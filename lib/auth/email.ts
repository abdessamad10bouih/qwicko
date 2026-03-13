import nodemailer from "nodemailer";

// ── Transporter ───────────────────────────────────────────────
function createTransporter() {
  const user = process.env.GMAIL_USER;
  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN;
  const accessToken = process.env.GMAIL_ACCESS_TOKEN;

  if (!user || !clientId || !clientSecret || !refreshToken) {
    throw new Error(
      `Gmail OAuth2 missing env vars. Have: user=${!!user} clientId=${!!clientId} clientSecret=${!!clientSecret} refreshToken=${!!refreshToken}`
    );
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      type: "OAuth2",
      user,
      clientId,
      clientSecret,
      refreshToken,
      accessToken,
    },
  });
}

const getBaseUrl = () =>
  (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

// ── Internal helper: send one email ──────────────────────────
async function sendMail(to: string, subject: string, html: string, text: string) {
  console.log(`[email] Sending "${subject}" to: ${to}`);
  console.log(`[email] GMAIL_USER: ${process.env.GMAIL_USER}`);
  console.log(`[email] Has CLIENT_ID: ${!!process.env.GMAIL_CLIENT_ID}`);
  console.log(`[email] Has REFRESH_TOKEN: ${!!process.env.GMAIL_REFRESH_TOKEN}`);

  const transporter = createTransporter();

  try {
    await transporter.verify();
    console.log(`[email] Transporter verified OK`);
  } catch (err) {
    console.error(`[email] Transporter verify FAILED:`, err);
    throw err;
  }

  const info = await transporter.sendMail({
    from: `Qwicko <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
    text,
  });

  console.log(`[email] Sent OK. MessageId: ${info.messageId}`);
  console.log(`[email] Response: ${JSON.stringify(info.response)}`);
}

// ── Shared HTML shell (dark theme) ───────────────────────────
function emailShell(content: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
</head>
<body style="margin:0;padding:0;background-color:#0f0f0f;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0f0f0f;padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#1a1a1a;border-radius:16px;overflow:hidden;border:1px solid #2a2a2a;">
        <tr><td style="background-color:#f59e0b;height:4px;"></td></tr>
        <tr><td style="padding:40px 40px 0;text-align:center;">
          <p style="margin:0;font-size:28px;font-weight:900;letter-spacing:-0.5px;color:#f59e0b;">QWICKO</p>
          <p style="margin:8px 0 0;font-size:13px;color:#666;letter-spacing:0.15em;text-transform:uppercase;">Plateforme d'enchères</p>
        </td></tr>
        ${content}
        <tr><td style="padding:24px 40px;border-top:1px solid #2a2a2a;text-align:center;">
          <p style="margin:0;font-size:12px;color:#444;">
            © ${new Date().getFullYear()} Qwicko ·
            <a href="mailto:info@qwicko.ch" style="color:#f59e0b;text-decoration:none;">info@qwicko.ch</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ─────────────────────────────────────────────────────────────
// 1. Verification email
// ─────────────────────────────────────────────────────────────
function verificationHtml(url: string): string {
  return emailShell(`
    <tr><td style="padding:40px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td align="center" style="font-size:40px;">✉️</td></tr>
      </table>
      <h1 style="margin:0 0 12px;font-size:22px;font-weight:800;color:#fff;text-align:center;">
        Confirmez votre adresse email
      </h1>
      <p style="margin:0 0 32px;font-size:15px;line-height:1.7;color:#999;text-align:center;">
        Bienvenue sur Qwicko ! Cliquez ci-dessous pour activer votre compte.
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
        <tr><td align="center">
          <a href="${url}" style="display:inline-block;padding:16px 40px;background-color:#f59e0b;color:#000;text-decoration:none;border-radius:50px;font-weight:800;font-size:14px;letter-spacing:0.08em;text-transform:uppercase;">
            Vérifier mon email →
          </a>
        </td></tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td style="background-color:#f59e0b0d;border:1px solid #f59e0b22;border-radius:10px;padding:14px 18px;">
          <p style="margin:0;font-size:13px;color:#d97706;">⏱ Lien valable <strong>24 heures</strong>.</p>
        </td></tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="background-color:#111;border:1px solid #2a2a2a;border-radius:10px;padding:16px 18px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#555;text-transform:uppercase;">Lien alternatif :</p>
          <p style="margin:0;font-size:11px;color:#f59e0b;word-break:break-all;font-family:monospace;">${url}</p>
        </td></tr>
      </table>
    </td></tr>
  `);
}

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const url = `${getBaseUrl()}/api/auth/verify-email?token=${token}`;
  await sendMail(
    email,
    "Vérifiez votre adresse email – Qwicko",
    verificationHtml(url),
    `Qwicko — Vérification email\n\n${url}\n\nLien valable 24h.`
  );
}

// ─────────────────────────────────────────────────────────────
// 2. Password reset email
// ─────────────────────────────────────────────────────────────
function resetHtml(url: string): string {
  return emailShell(`
    <tr><td style="padding:40px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td align="center" style="font-size:40px;">🔐</td></tr>
      </table>
      <h1 style="margin:0 0 12px;font-size:22px;font-weight:800;color:#fff;text-align:center;">
        Réinitialiser le mot de passe
      </h1>
      <p style="margin:0 0 32px;font-size:15px;line-height:1.7;color:#999;text-align:center;">
        Vous avez demandé à réinitialiser votre mot de passe.<br/>
        Cliquez ci-dessous pour en choisir un nouveau.
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
        <tr><td align="center">
          <a href="${url}" style="display:inline-block;padding:16px 40px;background-color:#f59e0b;color:#000;text-decoration:none;border-radius:50px;font-weight:800;font-size:14px;letter-spacing:0.08em;text-transform:uppercase;">
            Choisir un nouveau mot de passe →
          </a>
        </td></tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td style="background-color:#f59e0b0d;border:1px solid #f59e0b22;border-radius:10px;padding:14px 18px;">
          <p style="margin:0;font-size:13px;color:#d97706;">
            ⏱ Ce lien expire dans <strong>1 heure</strong>.
            Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
          </p>
        </td></tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="background-color:#111;border:1px solid #2a2a2a;border-radius:10px;padding:16px 18px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#555;text-transform:uppercase;">Lien alternatif :</p>
          <p style="margin:0;font-size:11px;color:#f59e0b;word-break:break-all;font-family:monospace;">${url}</p>
        </td></tr>
      </table>
    </td></tr>
  `);
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const url = `${getBaseUrl()}/reset-password?token=${token}`;
  await sendMail(
    email,
    "Réinitialisez votre mot de passe – Qwicko",
    resetHtml(url),
    `Qwicko — Réinitialisation du mot de passe\n\n${url}\n\nLien valable 1 heure.\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.`
  );
}

// ─────────────────────────────────────────────────────────────
// 3. New direct message email
// ─────────────────────────────────────────────────────────────
function newMessageHtml(
  senderName: string,
  itemTitle: string,
  preview: string,
  threadUrl: string
): string {
  const fullUrl = `${getBaseUrl()}${threadUrl}`;
  return emailShell(`
    <tr><td style="padding:40px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td align="center" style="font-size:40px;">💬</td></tr>
      </table>
      <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#fff;text-align:center;">
        Nouveau message
      </h1>
      <p style="margin:0 0 28px;font-size:14px;color:#888;text-align:center;">
        <strong style="color:#fff;">${senderName}</strong> vous a envoyé un message
      </p>

      <!-- Item context -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
        <tr><td style="background-color:#111;border:1px solid #2a2a2a;border-radius:10px;padding:14px 18px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.08em;">À propos de l'article</p>
          <p style="margin:0;font-size:14px;font-weight:700;color:#fff;">${itemTitle}</p>
        </td></tr>
      </table>

      <!-- Message preview -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
        <tr><td style="background-color:#1e1e1e;border-left:3px solid #f59e0b;border-radius:0 10px 10px 0;padding:16px 18px;">
          <p style="margin:0;font-size:14px;color:#ccc;line-height:1.6;font-style:italic;">"${preview}${preview.length >= 200 ? "…" : ""}"</p>
        </td></tr>
      </table>

      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
        <tr><td align="center">
          <a href="${fullUrl}" style="display:inline-block;padding:16px 40px;background-color:#f59e0b;color:#000;text-decoration:none;border-radius:50px;font-weight:800;font-size:14px;letter-spacing:0.08em;text-transform:uppercase;">
            Répondre →
          </a>
        </td></tr>
      </table>

      <p style="margin:0;font-size:12px;color:#444;text-align:center;">
        Vous recevez cet email car vous êtes en contact avec cet utilisateur suite à une enchère sur Qwicko.
      </p>
    </td></tr>
  `);
}

export async function sendNewMessageEmail(
  to: string,
  payload: {
    senderName: string;
    itemTitle: string;
    preview: string;
    threadUrl: string;
  }
): Promise<void> {
  await sendMail(
    to,
    `💬 ${payload.senderName} vous a envoyé un message – Qwicko`,
    newMessageHtml(payload.senderName, payload.itemTitle, payload.preview, payload.threadUrl),
    `Qwicko — Nouveau message de ${payload.senderName}\n\nÀ propos de : ${payload.itemTitle}\n\n"${payload.preview}"\n\nRépondre : ${getBaseUrl()}${payload.threadUrl}`
  );
}