// KhataAI scan endpoint.
// The Gemini API key lives only in the GEMINI_API_KEY environment variable
// on the server. Visitors never see it and never need their own key.

const ALLOWED_ORIGINS = [
  "https://haris-mughal-dev.github.io",
  "https://khata-ai.netlify.app",
  "https://khata-ai-pk.netlify.app",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
];

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
}

function reply(status, body, origin) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
}

export default async (req) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return reply(204, {}, origin);
  if (req.method !== "POST") return reply(405, { error: "Sirf POST chalega." }, origin);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return reply(500, { error: "Server par API key set nahi hai." }, origin);

  let payload;
  try {
    payload = await req.json();
  } catch {
    return reply(400, { error: "Photo ka data sahi nahi aya." }, origin);
  }

  const image = String(payload.image || "");
  const mime = String(payload.mime || "image/jpeg");
  if (!image) return reply(400, { error: "Photo nahi mili." }, origin);
  if (image.length > 4_500_000) return reply(413, { error: "Photo bohat bari hai. Chhoti photo lagao." }, origin);
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    return reply(400, { error: "Photo ka format support nahi hai. JPG ya PNG lagao." }, origin);
  }

  const models = [process.env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  const prompt = `This is a photo of a Pakistani shopkeeper's paper credit ledger (udhaar khata). Extract every entry.
Return ONLY a JSON array, no markdown, in this exact shape:
[{"name":"customer name","item":"item bought","amount":123,"date":"12 Dec","paid":false}]
Rules: amount is a number in rupees with no commas. If the item is unclear, use "Udhaar". If the date is unclear, use "". paid is true only if the entry is clearly crossed out or marked paid. Read Urdu, Roman Urdu and English handwriting.`;

  let res = null;
  let lastErrorText = "";
  for (const model of models) {
    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: image } }] }],
            generationConfig: { response_mime_type: "application/json" }
          })
        }
      );
    } catch {
      return reply(502, { error: "AI service tak pohanch nahi ho saki. Dobara koshish karo." }, origin);
    }
    if (res.ok) break;
    lastErrorText = await res.text();
    if (res.status !== 404 && res.status !== 400) break;
  }

  if (!res || !res.ok) {
    const status = res && res.status === 429 ? 429 : 502;
    const error = res && res.status === 429
      ? "Aaj ki free limit khatam ho gayi hai. Kal dobara koshish karo."
      : "AI scan nahi ho saka. Saaf roshni me seedhi photo le kar dobara lagao.";
    let detail = "";
    try { detail = String(JSON.parse(lastErrorText)?.error?.message || "").slice(0, 200); } catch {}
    return reply(status, { error, detail }, origin);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "[]";
  let parsed;
  try {
    parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch {
    return reply(502, { error: "AI ka jawab samajh nahi aya. Dobara scan karo." }, origin);
  }
  if (!Array.isArray(parsed)) return reply(502, { error: "AI ka jawab samajh nahi aya. Dobara scan karo." }, origin);

  const entries = parsed.filter((e) => e && e.name).map((e) => ({
    name: String(e.name),
    item: String(e.item || "Udhaar"),
    amount: Number(String(e.amount).replace(/[^0-9.]/g, "")) || 0,
    date: String(e.date || ""),
    paid: Boolean(e.paid)
  }));

  return reply(200, { entries }, origin);
};
