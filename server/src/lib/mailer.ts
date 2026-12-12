import nodemailer from 'nodemailer';
import { prisma, ensureSiteConfig } from './prisma.js';
import { decryptSecret } from './crypto.js';

export interface SendOtpResult {
  sentViaSmtp: boolean;
  devOtp?: string;
}

export async function sendVerificationOtp(
  email: string,
  code: string,
  purpose: 'register' | 'reset'
): Promise<SendOtpResult> {
  const cfg = await ensureSiteConfig();
  const smtpHost = cfg.smtpHost || process.env.SMTP_HOST || '';
  const smtpPort = cfg.smtpPort || Number(process.env.SMTP_PORT || 465);
  const smtpSecure = cfg.smtpHost ? cfg.smtpSecure : process.env.SMTP_SECURE !== 'false';
  const smtpUser = cfg.smtpUser || process.env.SMTP_USER || '';
  const smtpPass = decryptSecret(cfg.smtpPassEnc) || process.env.SMTP_PASS || '';
  const smtpFrom = cfg.smtpFrom || process.env.SMTP_FROM || smtpUser || 'noreply@ieltsquest.local';

  const isProd = process.env.NODE_ENV === 'production';

  if (!smtpHost || !smtpUser || !smtpPass) {
    const userCount = await prisma.user.count();
    if (isProd && userCount > 0) {
      throw new Error('SMTP 邮件服务尚未配置，请联系管理员在后台设置 SMTP 参数。');
    }
    console.log(`[BOOTSTRAP/DEV EMAIL OTP] purpose=${purpose} to=${email} code=${code}`);
    return { sentViaSmtp: false, devOtp: code };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  const actionText = purpose === 'register' ? '注册账号验证' : '重置登录密码';
  await transporter.sendMail({
    from: smtpFrom,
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
  const smtpHost = cfg.smtpHost || process.env.SMTP_HOST || '';
  const smtpPort = cfg.smtpPort || Number(process.env.SMTP_PORT || 465);
  const smtpSecure = cfg.smtpHost ? cfg.smtpSecure : process.env.SMTP_SECURE !== 'false';
  const smtpUser = cfg.smtpUser || process.env.SMTP_USER || '';
  const smtpPass = decryptSecret(cfg.smtpPassEnc) || process.env.SMTP_PASS || '';
  const smtpFrom = cfg.smtpFrom || process.env.SMTP_FROM || smtpUser;

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new Error('请先填写 SMTP Host、发件邮箱和 16 位邮箱授权码，并点击「保存站长配置」。');
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  try {
    await transporter.sendMail({
      from: smtpFrom || smtpUser,
      to: toEmail,
      subject: '【剑雅写作闯关工作室】SMTP 真实发信测试成功',
      text: `恭喜！您的邮箱 SMTP 配置（${smtpHost}:${smtpPort}）已通过真实发信测试，注册验证码现在可以正常发送给公网用户。`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F6F4EF; border-radius: 12px;">
          <div style="background: #FFFFFF; padding: 24px; border-radius: 10px; border: 1px solid #E5E7EB;">
            <h2 style="margin: 0 0 10px; color: #0D9488; font-size: 18px;">✓ SMTP 真实发信测试成功</h2>
            <p style="color: #475569; font-size: 14px; line-height: 1.6;">
              当前发信服务器：<strong>${smtpHost}:${smtpPort}</strong><br/>
              您的公网用户注册邮箱验证码与找回密码邮件已可正常送达。
            </p>
          </div>
        </div>
      `
    });
  } catch (err: any) {
    const rawMsg = String(err?.message || '');
    if (rawMsg.includes('535') || /authentication|invalid login|auth/i.test(rawMsg)) {
      throw new Error(
        `邮箱认证失败（${rawMsg}）。请确认填写的是 QQ/163 邮箱「16 位 POP3/SMTP 授权码」，而不是邮箱登录密码。`
      );
    }
    throw new Error(`SMTP 发送测试邮件失败：${rawMsg}`);
  }
}
