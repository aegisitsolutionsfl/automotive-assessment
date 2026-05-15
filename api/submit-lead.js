import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, email, company, score, level, answers } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    // Build a formatted answer breakdown
    const answerLines = Object.entries(answers || {})
      .map(([category, value]) => `  • ${category}: ${value}/10`)
      .join("\n");

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #00060F; padding: 24px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="color: #FAA224; margin: 0; font-size: 22px;">New Assessment Submission</h1>
          <p style="color: #C8C4B8; margin: 8px 0 0 0; font-size: 14px;">Aegis IT Solutions — Automotive Operational Excellence</p>
        </div>
        <div style="background: #ffffff; padding: 28px 32px; border: 1px solid #e5e5e5;">
          <h2 style="color: #00060F; margin: 0 0 20px 0; font-size: 18px;">Contact Information</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #666; width: 120px;">Name</td>
              <td style="padding: 8px 0; color: #00060F; font-weight: 600;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Email</td>
              <td style="padding: 8px 0; color: #00060F; font-weight: 600;">
                <a href="mailto:${email}" style="color: #FAA224;">${email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Company</td>
              <td style="padding: 8px 0; color: #00060F; font-weight: 600;">${company || "Not provided"}</td>
            </tr>
          </table>

          <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 24px 0;" />

          <h2 style="color: #00060F; margin: 0 0 16px 0; font-size: 18px;">Assessment Results</h2>
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
            <span style="font-size: 48px; font-weight: 800; color: #FAA224;">${score}</span>
            <div>
              <div style="font-size: 18px; font-weight: 700; color: #00060F;">${level}</div>
              <div style="font-size: 13px; color: #666;">out of 100</div>
            </div>
          </div>

          <h3 style="color: #00060F; margin: 24px 0 12px 0; font-size: 15px;">Response Breakdown</h3>
          <pre style="background: #f8f6ec; padding: 16px; border-radius: 8px; font-size: 13px; color: #333; white-space: pre-wrap;">${answerLines || "No answers recorded"}</pre>
        </div>
        <div style="background: #f5f5f5; padding: 16px 32px; border-radius: 0 0 12px 12px; border: 1px solid #e5e5e5; border-top: 0;">
          <p style="margin: 0; font-size: 12px; color: #999;">This lead was captured from the Aegis IT Automotive Operational Excellence Assessment.</p>
        </div>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: "Aegis Assessment <assessments@aegisitsolutions.net>",
      to: ["info@aegisitsolutions.net"],
      replyTo: email,
      subject: `New Assessment Lead: ${name} — ${company || "No Company"} (Score: ${score}/100)`,
      html: htmlContent,
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(500).json({ error: "Failed to send email" });
    }

    return res.status(200).json({ success: true, id: data?.id });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
