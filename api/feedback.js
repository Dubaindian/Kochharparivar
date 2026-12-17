// Vercel Node.js Serverless Function: POST /api/feedback
// Configure RESEND_API_KEY and RESEND_FROM_EMAIL in Vercel project settings.
const TO = "ashishkochhar@hotmail.com";
const CC = "kochhar13@gmail.com";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Feedback email is not configured: RESEND_API_KEY or RESEND_FROM_EMAIL is missing.");
    return res.status(503).json({ error: "Email delivery is not configured yet. Please contact the website administrator." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    if (body._honey) return res.status(200).json({ ok: true });

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: "Please complete all required fields." });
    }
    if (name.length > 80 || email.length > 120 || subject.length > 120 || message.length > 3000) {
      return res.status(400).json({ error: "One or more fields exceed the allowed length." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (/[\r\n]/.test(email) || /[\r\n]/.test(subject)) {
      return res.status(400).json({ error: "Invalid email or subject format." });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const mail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": \`Bearer \${apiKey}\`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [TO],
        cc: [CC],
        reply_to: email,
        subject: \`KOCHHAR Parivar query: \${subject}\`,
        text: \`A new KOCHHAR Parivar query was submitted.\n\nName: \${name}\nEmail: \${email}\nSubject: \${subject}\n\n\${message}\`,
        html: \`<h2>New KOCHHAR Parivar query</h2><p><b>Name:</b> \${safeName}</p><p><b>Email:</b> \${safeEmail}</p><p><b>Subject:</b> \${safeSubject}</p><hr><p>\${safeMessage}</p>\`
      })
    });

    const result = await mail.json().catch(() => ({}));
    if (!mail.ok) {
      console.error("Resend rejected feedback email:", mail.status, result);
      return res.status(502).json({ error: "The email provider could not deliver your query. Please try again later." });
    }
    return res.status(200).json({ ok: true, id: result.id });
  } catch (error) {
    console.error("Feedback API error:", error);
    return res.status(400).json({ error: "The submission could not be processed. Please check the form and try again." });
  }
};
