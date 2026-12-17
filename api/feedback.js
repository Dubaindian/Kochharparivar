// Vercel Node.js Serverless Function: POST /api/feedback
const TO = "ashishkochhar@hotmail.com";
const CC = "kochhar13@gmail.com";

function escapeHtml(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, (ch) => map[ch]);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  // FormSubmit handles delivery without requiring a custom sending domain or API key.
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    if (body._honey) return res.status(200).json({ ok: true });
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    if (!name || !email || !subject || !message) return res.status(400).json({ error: "Please complete all required fields." });
    if (name.length > 80 || email.length > 120 || subject.length > 120 || message.length > 3000) return res.status(400).json({ error: "One or more fields exceed the allowed length." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: "Please enter a valid email address." });
    if (/[\r\n]/.test(email) || /[\\r\\n]/.test(subject)) return res.status(400).json({ error: "Invalid email or subject format." });
    const safeName = escapeHtml(name), safeEmail = escapeHtml(email), safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const mail = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(TO), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name,
        email: email,
        subject: "KOCHHAR Parivar query: " + subject,
        message: "A new KOCHHAR Parivar query was submitted.\\n\\nName: " + name + "\nEmail: " + email + "\nSubject: " + subject + "\n\n" + message,
        _cc: CC,
        _replyto: email,
        _template: "table",
        _url: "https://kochharparivar.vercel.app/feedback"
      })
    });
    const result = await mail.json().catch(() => ({}));
    if (!mail.ok || result.success === false || result.success === "false") { console.error("FormSubmit rejected feedback email:", mail.status, result); return res.status(502).json({ error: result.message || "The email provider could not deliver your query. Please try again later." }); }
    return res.status(200).json({ ok: true, id: result.id });
  } catch (error) { console.error("Feedback API error:", error); return res.status(400).json({ error: "The submission could not be processed. Please check the form and try again." }); }
}
