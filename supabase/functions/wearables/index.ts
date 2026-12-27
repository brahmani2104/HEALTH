// Supabase Edge Function: per-user Fitbit (Google Health API) + WHOOP sync.
// Deploy: supabase functions deploy wearables
// Secrets (supabase secrets set ...): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
//   WHOOP_CLIENT_ID, WHOOP_CLIENT_SECRET
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY are injected.
// Tokens live ONLY in public.wearable_connections (RLS on, no client
// policies) keyed by the signed-in user's id — never returned to browsers,
// never shared between users. The app owner needs no wearable account.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const env = (k: string) => Deno.env.get(k) ?? "";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));

const PROVIDERS: Record<string, { tokenUrl: string; id: string; secret: string }> = {
  fitbit: { tokenUrl: "https://oauth2.googleapis.com/token", id: "GOOGLE_CLIENT_ID", secret: "GOOGLE_CLIENT_SECRET" },
  whoop: { tokenUrl: "https://api.prod.whoop.com/oauth/oauth2/token", id: "WHOOP_CLIENT_ID", secret: "WHOOP_CLIENT_SECRET" },
};

async function tokenRequest(provider: string, params: Record<string, string>) {
  const p = PROVIDERS[provider];
  const r = await fetch(p.tokenUrl, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env(p.id), client_secret: env(p.secret), ...params }),
  });
  const d = await r.json();
  if (!r.ok || !d.access_token) throw new Error(d.error_description || d.error || `${provider} token exchange failed`);
  return d;
}
async function saveTokens(userId: string, provider: string, d: any, prevRefresh?: string) {
  const { error } = await admin.from("wearable_connections").upsert({
    user_id: userId, provider, access_token: d.access_token,
    refresh_token: d.refresh_token ?? prevRefresh ?? null,
    expires_at: new Date(Date.now() + (d.expires_in ?? 3600) * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error("Could not store connection");
}
async function getToken(userId: string, provider: string) {
  const { data } = await admin.from("wearable_connections").select("*")
    .eq("user_id", userId).eq("provider", provider).maybeSingle();
  if (!data) throw new Error(`${provider} is not connected for your account`);
  if (new Date(data.expires_at).getTime() > Date.now() + 60_000) return data.access_token;
  if (!data.refresh_token) throw new Error(`${provider} connection expired — reconnect in Settings`);
  const d = await tokenRequest(provider, { grant_type: "refresh_token", refresh_token: data.refresh_token });
  await saveTokens(userId, provider, d, data.refresh_token);
  return d.access_token;
}
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
function deepFind(obj: any, keys: string[]): number | null {
  if (!obj || typeof obj !== "object") return null;
  for (const [k, v] of Object.entries(obj)) {
    if (keys.includes(k) && num(v) != null) return num(v);
    const r = deepFind(v, keys); if (r != null) return r;
  }
  return null;
}
async function googleMetrics(token: string) {
  const h = { Authorization: `Bearer ${token}` };
  const base = "https://health.googleapis.com/v4/users/me/dataTypes";
  const get = async (type: string) => {
    const r = await fetch(`${base}/${type}/dataPoints?pageSize=25`, { headers: h });
    return r.ok ? await r.json() : {};
  };
  const today = new Date().toISOString().slice(0, 10);
  const [stepsR, sleepR, hrvR, rhrR, spo2R, kcalR] = await Promise.all([
    fetch(`${base}/steps/dataPoints:dailyRollUp`, { method: "POST", headers: { ...h, "Content-Type": "application/json" },
      body: JSON.stringify({ range: { start: { date: today }, end: { date: today } }, windowSizeDays: 1 }) })
      .then(r => r.ok ? r.json() : {}).catch(() => ({})),
    get("sleep"), get("daily-heart-rate-variability"), get("daily-resting-heart-rate"),
    get("daily-oxygen-saturation"), get("active-energy-burned"),
  ]);
  const pts = (r: any) => r?.dataPoints ?? r?.rollupDataPoints ?? [];
  const sleepPt: any = pts(sleepR).at(-1);
  const mins = deepFind(sleepPt, ["minutesAsleep"]);
  return {
    steps: deepFind(stepsR, ["countSum", "count"]),
    activeKcal: deepFind(kcalR, ["kcalSum", "kilocalories", "kcal"]),
    sleep: mins ? { hours: mins / 60, bed: sleepPt?.sleep?.interval?.startTime ?? null, wake: sleepPt?.sleep?.interval?.endTime ?? null } : null,
    hrv: deepFind(hrvR, ["averageHeartRateVariabilityMilliseconds"]),
    rhr: deepFind(rhrR, ["beatsPerMinute"]),
    spo2: deepFind(spo2R, ["averagePercentage", "percentage", "averageSaturationPercentage"]),
  };
}
async function whoopMetrics(token: string) {
  const h = { Authorization: `Bearer ${token}` };
  const get = async (path: string) => {
    const r = await fetch(`https://api.prod.whoop.com/developer/v2/${path}?limit=1`, { headers: h });
    return r.ok ? (await r.json())?.records?.[0] : null;
  };
  const [rec, sleep, cycle] = await Promise.all([get("recovery"), get("activity/sleep"), get("cycle")]);
  const stage = sleep?.score?.stage_summary;
  const asleepMs = stage ? (stage.total_light_sleep_time_milli ?? 0) + (stage.total_slow_wave_sleep_time_milli ?? 0) + (stage.total_rem_sleep_time_milli ?? 0) : null;
  return {
    steps: num(cycle?.score?.steps ?? cycle?.steps),
    activeKcal: cycle?.score?.kilojoule ? Math.round(cycle.score.kilojoule / 4.184) : null,
    sleep: asleepMs ? { hours: asleepMs / 3600000, bed: sleep.start ?? null, wake: sleep.end ?? null } : null,
    hrv: num(rec?.score?.hrv_rmssd_milli), rhr: num(rec?.score?.resting_heart_rate),
    spo2: num(rec?.score?.spo2_percentage), recovery: num(rec?.score?.recovery_score),
    strain: num(cycle?.score?.strain),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const userClient = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Sign in first" }, 401);
    const { action, provider, code, redirect_uri } = await req.json();
    if (!PROVIDERS[provider]) return json({ error: "Unknown provider" }, 400);
    if (action === "exchange") {
      const d = await tokenRequest(provider, { grant_type: "authorization_code", code, redirect_uri });
      await saveTokens(user.id, provider, d);
      return json({ connected: true });
    }
    if (action === "disconnect") {
      await admin.from("wearable_connections").delete().eq("user_id", user.id).eq("provider", provider);
      return json({ disconnected: true });
    }
    if (action === "sync") {
      const token = await getToken(user.id, provider);
      const metrics = provider === "fitbit" ? await googleMetrics(token) : await whoopMetrics(token);
      return json({ metrics });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 400);
  }
});
