const DEFAULT_STATE = {
  raceState: "IDLE",
  lightsStage: 0,
  winner: 0,
  lane1: { status: "READY", reactionMs: 0, realStartDelayMs: 0, sector1Ms: 0, sector2Ms: 0, sector3Ms: 0, totalTrackMs: 0, totalRaceMs: 0 },
  lane2: { status: "READY", reactionMs: 0, realStartDelayMs: 0, sector1Ms: 0, sector2Ms: 0, sector3Ms: 0, totalTrackMs: 0, totalRaceMs: 0 }
};

export async function onRequestGet({ env }) {
  const data = await env.RACE_KV.get("current_race");
  return new Response(data || JSON.stringify(DEFAULT_STATE), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const authHeader = request.headers.get("Authorization");
  const expectedToken = env.API_SECRET || "track-secret-123";

  if (authHeader !== `Bearer ${expectedToken}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    const payload = await request.json();
    await env.RACE_KV.put("current_race", JSON.stringify(payload));
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }
}
