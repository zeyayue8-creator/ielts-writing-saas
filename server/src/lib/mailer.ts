import nodemailer from 'nodemailer';
import { prisma, ensureSiteConfig } from './prisma.js';
import { decryptSecret } from './crypto.js';

export interface SendOtpResult {
  sentViaSmtp: boolean;
  devOtp?: string;
}

interface DeliverMailParams {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}

async function deliverMail(p: DeliverMailParams) {
  const hostLower = p.smtpHost.trim().toLowerCase();

  // Option A: Brevo HTTPS v3 API (Port 443 - works on Render Free Tier without domain!)
  if (hostLower === 'brevo-api') {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        'api-key': p.smtpPass
      },
      body: JSON.stringify({
        sender: { name: '剑雅写作闯关工作室', email: p.smtpUser },
        to: [{ email: p.to }],
        subject: p.subject,
        htmlContent: p.html,
        textContent: p.text
      })
    });
    if (!res.ok) {
      const errBody: any = await res.json().catch(() => ({}));
      throw new Error(`Brevo API 发信失败 (${res.status}): ${errBody?.message || JSON.stringify(errBody)}`);
    }
    return;
  }

  // Option B: Resend HTTPS API (Port 443)
  if (hostLower === 'resend-api') {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${p.smtpPass}`
      },
      body: JSON.stringify({
        from: p.smtpFrom || p.smtpUser,
        to: [p.to],
        subject: p.subject,
        html: p.html,
        text: p.text
      })
    });
    if (!res.ok) {
      const errBody: any = await res.json().catch(() => ({}));
      throw new Error(`Resend API 发信失败 (${res.status}): ${errBody?.message || JSON.stringify(errBody)}`);
    }
    return;
  }

  // Option B2: Generic HTTPS Relay (e.g. Google Apps Script Web App on Port 443)
  if (hostLower.startsWith('https://')) {
    const res = await fetch(p.smtpHost.trim(), {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: p.smtpPass,
        fromName: '剑雅写作闯关工作室',
        to: p.to,
        subject: p.subject,
        html: p.html,
        text: p.text
      })
    });
    const bodyJson: any = await res.json().catch(() => ({}));
    if (!res.ok || bodyJson?.ok === false) {
      throw new Error(
        `HTTPS 邮件中继发信失败 (${res.status}): ${bodyJson?.error || JSON.stringify(bodyJson)}`
      );
    }
    return;
  }

  // Option C: Standard SMTP (QQ / 163 / Paid Render / Custom VPS)
  const transporter = nodemailer.createTransport({
    host: p.smtpHost,
    port: p.smtpPort,
    secure: p.smtpSecure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: p.smtpUser,
      pass: p.smtpPass
    }
  });

  try {
    await transporter.sendMail({
      from: p.smtpFrom || p.smtpUser,
      to: p.to,
      subject: p.subject,
      text: p.text,
      html: p.html
    });
  } catch (err: any) {
    const rawMsg = String(err?.message || '');
    if (rawMsg.includes('535') || /authentication|invalid login|auth/i.test(rawMsg)) {
      throw new Error(
        `邮箱认证失败（${rawMsg}）。请确认填写的是 QQ/163 邮箱「16 位 POP3/SMTP 授权码」，而不是邮箱登录密码。`
      );
    }
    if (/timed out|timeout|ETIMEDOUT|ECONNREFUSED/i.test(rawMsg)) {
      throw new Error(
        `连接 SMTP（${p.smtpHost}:${p.smtpPort}）超时。注意：Render 免费版实例屏蔽了 25/465/587 外发端口，请在站长后台改点「Brevo HTTPS 预设」通过 443 端口免费发信。`
      );
    }
    throw new Error(`SMTP 发信失败：${rawMsg}`);
  }
}

function loadSmtpFromCfg(cfg: Awaited<ReturnType<typeof ensureSiteConfig>>) {
  const smtpHost = cfg.smtpHost || process.env.SMTP_HOST || '';
  const smtpPort = cfg.smtpPort || Number(process.env.SMTP_PORT || 465);
  const smtpSecure = cfg.smtpHost ? cfg.smtpSecure : process.env.SMTP_SECURE !== 'false';
  const smtpUser = cfg.smtpUser || process.env.SMTP_USER || '';
  const smtpPass = decryptSecret(cfg.smtpPassEnc) || process.env.SMTP_PASS || '';
  const smtpFrom = cfg.smtpFrom || process.env.SMTP_FROM || smtpUser || 'noreply@ieltsquest.local';
  return { smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass, smtpFrom };
}

export async function sendVerificationOtp(
  email: string,
  code: string,
  purpose: 'register' | 'reset'
): Promise<SendOtpResult> {
  const cfg = await ensureSiteConfig();
  const s = loadSmtpFromCfg(cfg);
  const isProd = process.env.NODE_ENV === 'production';

  if (!s.smtpHost || !s.smtpUser || !s.smtpPass) {
    const userCount = await prisma.user.count();
    if (isProd && userCount > 0) {
      throw new Error('SMTP 邮件服务尚未配置，请联系管理员在后台设置发信参数。');
    }
    console.log(`[BOOTSTRAP/DEV EMAIL OTP] purpose=${purpose} to=${email} code=${code}`);
    return { sentViaSmtp: false, devOtp: code };
  }

  const actionText = purpose === 'register' ? '注册账号验证' : '重置登录密码';
  await deliverMail({
    ...s,
    to: email,
    subject: `【剑雅写作闯关工作室】您的${actionText}验证码：${code}`,
    text: `您好！\n\n您正在进行剑雅写作闯关工作室「${actionText}」，验证码为：${code}（10分钟内有效）。\n如非本人操作，请忽略此邮件。`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F4EF; border-radius: 12px;">
        <div style="background: #FFFFFF; padding: 28px; border-radius: 10px; border: 1px solid #E5E7EB;">
          <h2 style="margin: 0 0 12px; color: #1E3A5F; font-size: 20px;">剑雅写作闯关工作室 · 邮箱验证</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">您正在进行 <strong>${actionText}</strong>，请在 10 分钟内输入以下 6 位数字验证码：</p>
          <div style="margin: 20px 0; padding: 14px 20px; background: #EEF2FF; border: 1px dashed #5B4FE9; border-radius: 8px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #5B4FE9;">
            ${code}
          </div>
          <p style="color: #94A3B8; font-size: 12px; margin: 0;">如非本人操作，请忽略本邮件。</p>
        </div>
      </div>
    `
  });

  return { sentViaSmtp: true };
}

export async function sendTestEmail(toEmail: string) {
  const cfg = await ensureSiteConfig();
  const s = loadSmtpFromCfg(cfg);

  if (!s.smtpHost || !s.smtpUser || !s.smtpPass) {
    throw new Error('请先填写发信服务器（如 brevo-api 或 smtp.qq.com）、发件邮箱与授权码/API Key 并点击「保存站长配置」。');
  }

  await deliverMail({
    ...s,
    to: toEmail,
    subject: '【剑雅写作闯关工作室】真实发信测试成功',
    text: `恭喜！您的邮箱发信配置（${s.smtpHost}:${s.smtpPort}）已通过真实发信测试，公网注册验证码现可正常送达。`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F4EF; border-radius: 12px;">
        <div style="background: #FFFFFF; padding: 24px; border-radius: 10px; border: 1px solid #E5E7EB;">
          <h2 style="margin: 0 0 10px; color: #0D9488; font-size: 18px;">✓ 真实发信测试成功</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            当前发信通道：<strong>${s.smtpHost}:${s.smtpPort}</strong><br/>
            您的公网用户注册邮箱验证码与找回密码邮件已可正常送达。
          </p>
        </div>
      </div>
    `
  });
}
