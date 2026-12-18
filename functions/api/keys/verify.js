const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

const normalizeKey = (raw = "") => String(raw).trim().toUpperCase();

async function handleVerify(request, env) {
  if (!env.KEYS_KV) {
    return json({ valid: false, reason: "MISSING_KV_BINDING" }, 500);
  }

  const url = new URL(request.url);
  let rawKey = url.searchParams.get("key") || "";

  if (!rawKey && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    rawKey = body.key || "";
  }

  const key = normalizeKey(rawKey);
  if (!key) {
    return json({ valid: false, reason: "EMPTY_KEY" }, 400);
  }

  const record = await env.KEYS_KV.get(`key:${key}`, "json");
  if (!record || record.revoked || record.status !== "active") {
    return json({ valid: false, reason: "NOT_FOUND_OR_REVOKED" }, 404);
  }

  if (record.expiresAt && Date.now() > Number(record.expiresAt)) {
    return json({ valid: false, reason: "EXPIRED" }, 410);
  }

  return json({
    valid: true,
    key,
    expiresAt: record.expiresAt,
  });
}

export const onRequestGet = ({ request, env }) => handleVerify(request, env);
export const onRequestPost = ({ request, env }) => handleVerify(request, env);
