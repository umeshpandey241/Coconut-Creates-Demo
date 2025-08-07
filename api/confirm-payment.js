// api/confirm-payment.js
import nodemailer from "nodemailer";
import formidable from "formidable";

import fs from "fs";
// import path from "path";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const form = new formidable.IncomingForm({ keepExtensions: true });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "Form parsing error." });

    const { name, email } = fields;
    const screenshot = files.screenshot;

    if (!name || !email || !screenshot) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const screenshotPath = screenshot.filepath || screenshot.path;

    // Email to admin
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: "New Payment Received",
      text: `Name: ${name}\nEmail: ${email}`,
      attachments: [
        {
          filename: screenshot.originalFilename,
          content: fs.createReadStream(screenshotPath),
        },
      ],
    });

    // Confirmation email to user
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Order Confirmation",
      html: `<p>Hi ${name},</p><p>We’ve received your payment. Your handmade product will be shipped soon!</p><p>Thank you! 🙌</p>`,
    });

    return res.status(200).json({ success: true });
  });
}
