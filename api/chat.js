export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { message, context = "" } = req.body || {};
  if (!message || typeof message !== "string") return res.status(400).json({ error: "A message is required." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "Gemini API is not configured. Add GEMINI_API_KEY in Vercel project environment variables." });
  const system = `You are IntelliBank AI Enterprise, an academic banking operations and predictive analytics assistant. You support education and prototype analysis only. Never claim access to live bank systems. Never request or expose passwords, PINs, OTPs, full card numbers, account credentials, or unnecessary personal data. Do not execute transactions, transfer funds, freeze accounts, approve/decline loans, file regulatory reports, or make binding compliance decisions. Treat fraud/AML alerts as leads, not proof. Require qualified human review for high-impact decisions. Clearly distinguish uploaded data from illustrative examples; mention uncertainty and model limitations. Explain concepts in clear professional language. Dataset context: ${String(context).slice(0,12000)}`;
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: message.slice(0,5000) }] }], generationConfig: { temperature: 0.35, maxOutputTokens: 1200 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "Gemini request failed." });
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "I could not generate a response.";
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: "AI service request failed." });
  }
}
