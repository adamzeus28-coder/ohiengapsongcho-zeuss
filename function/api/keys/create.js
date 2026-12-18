const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

const normalizeKey = (raw = "") => String(raw).trim().toUpperCase();

export async function onRequestPost({ request, env }) {
  if (!env.KEYS_KV) {
    return json({ ok: false, error: "MISSING_KV_BINDING" }, 500);
  }

  const body = await request.json().catch(() => ({}));
  const adminToken = request.headers.get("x-admin-token") || "";
  if (!env.ADMIN_TOKEN || adminToken !== env.ADMIN_TOKEN) {
    return json({ ok: false, error: "UNAUTHORIZED" }, 401);
  }

  const prefix = normalizeKey(body.prefix || "TMK");
  const randomPart = crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  const key = normalizeKey(body.customKey || `${prefix}-${randomPart}`);
  const expiresAt = body.ttlSeconds ? Date.now() + Number(body.ttlSeconds) * 1000 : null;

  const record = {
    key,
    status: "active",
    revoked: false,
    createdAt: Date.now(),
    expiresAt,
    note: String(body.note || "").slice(0, 200),
  };

  // Lưu thống nhất dưới 1 key chuẩn hóa duy nhất
  await env.KEYS_KV.put(`key:${key}`, JSON.stringify(record));

  // Đọc lại ngay để xác nhận đã ghi vào đúng KV namespace
  const verify = await env.KEYS_KV.get(`key:${key}`, "json");
  if (!verify || verify.status !== "active") {
    return json({ ok: false, error: "WRITE_VERIFY_FAILED" }, 500);
  }

  return json({ ok: true, key, record: verify });
}
