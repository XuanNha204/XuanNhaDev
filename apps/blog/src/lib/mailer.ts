import nodemailer from "nodemailer";
import { SITE } from "./site";

export interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export interface SendMailResult {
  sent: boolean;
  provider: "resend" | "gmail" | "none";
  error?: string;
}

/** Gửi email qua Resend API miễn phí (ưu tiên) hoặc Gmail App Password (dự phòng). */
export async function sendMail(input: SendMailInput): Promise<SendMailResult> {
  const from = process.env.EMAIL_FROM || `${SITE.name} <${process.env.GMAIL_USER || SITE.author.email}>`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          text: input.text,
          html: input.html,
          ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        return { sent: false, provider: "resend", error: `HTTP ${res.status}: ${msg.slice(0, 180)}` };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      return { sent: false, provider: "resend", error: String(err) };
    }
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  if (gmailUser && gmailPass) {
    try {
      const transport = nodemailer.createTransport({
        service: "gmail",
        auth: { user: gmailUser, pass: gmailPass },
      });
      await transport.sendMail({
        from: `${SITE.name} <${gmailUser}>`,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
        ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      });
      return { sent: true, provider: "gmail" };
    } catch (err) {
      return { sent: false, provider: "gmail", error: String(err) };
    }
  }

  return { sent: false, provider: "none", error: "Chưa cấu hình RESEND_API_KEY hoặc GMAIL_APP_PASSWORD." };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendDoubleOptInEmail(params: {
  to: string;
  confirmUrl: string;
  unsubscribeUrl: string;
  leadMagnetTitle?: string;
}): Promise<SendMailResult> {
  const subject = params.leadMagnetTitle
    ? `Xác nhận email để nhận: ${params.leadMagnetTitle}`
    : `Xác nhận đăng ký bản tin ${SITE.name}`;

  const text = [
    `Chào bạn,`,
    ``,
    params.leadMagnetTitle
      ? `Bấm vào liên kết dưới đây để xác nhận email và tải ngay "${params.leadMagnetTitle}":`
      : `Bấm vào liên kết dưới đây để xác nhận đăng ký bản tin từ ${SITE.name}:`,
    params.confirmUrl,
    ``,
    `Nếu bạn không thực hiện yêu cầu này, cứ bỏ qua email này.`,
    `Hủy đăng ký bất cứ lúc nào: ${params.unsubscribeUrl}`,
  ].join("\n");

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;line-height:1.6;">
      <p style="font-size:13px;color:#6b7280;margin:0 0 12px;">${escapeHtml(SITE.name)}</p>
      <h2 style="margin:0 0 16px;font-size:22px;letter-spacing:-0.02em;">Xác nhận địa chỉ email</h2>
      <p style="margin:0 0 20px;">
        ${
          params.leadMagnetTitle
            ? `Bấm nút bên dưới để xác nhận email và mở liên kết tải <strong>${escapeHtml(params.leadMagnetTitle)}</strong>.`
            : `Bấm nút bên dưới để xác nhận đăng ký nhận bài viết mới nhất về VPS, AI lập trình và công cụ dev.`
        }
      </p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(params.confirmUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#111827;color:#ffffff;text-decoration:none;font-weight:600;">
          Xác nhận email
        </a>
      </p>
      <p style="font-size:12px;color:#6b7280;border-top:1px solid #e5e7eb;padding-top:16px;">
        Nếu bạn không yêu cầu đăng ký, hãy bỏ qua thư này.
        <a href="${escapeHtml(params.unsubscribeUrl)}" style="color:#6b7280;">Hủy đăng ký</a>.
      </p>
    </div>
  `;

  return sendMail({ to: params.to, subject, text, html });
}

export async function sendContactNotification(params: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<SendMailResult> {
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL || SITE.author.email;
  const subject = `[XuanNha.Dev] Liên hệ mới (${params.topic}) từ ${params.name}`;
  const text = `Người gửi: ${params.name} <${params.email}>\nChủ đề: ${params.topic}\n\n${params.message}`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;padding:16px;color:#111827;">
      <h3 style="margin:0 0 12px;">Tin nhắn mới từ xuannhadev.com</h3>
      <p><strong>Người gửi:</strong> ${escapeHtml(params.name)} (${escapeHtml(params.email)})</p>
      <p><strong>Chủ đề:</strong> ${escapeHtml(params.topic)}</p>
      <pre style="white-space:pre-wrap;background:#f3f4f6;padding:14px;border-radius:10px;font-family:inherit;">${escapeHtml(params.message)}</pre>
    </div>
  `;
  return sendMail({ to: notifyTo, subject, text, html, replyTo: params.email });
}
