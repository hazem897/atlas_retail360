import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
})

export async function sendOtpEmail(email: string, adminName: string, otpCode: string): Promise<boolean> {
  const subject = `[Atlas Retail 360] Votre code de sécurité 2FA : ${otpCode}`
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Atlas Retail 360 - Code de Sécurité</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F6F8; margin: 0; padding: 24px; color: #111827; }
        .container { max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(18, 48, 74, 0.08); }
        .header { background-color: #12304A; padding: 32px 24px; text-align: center; color: #FFFFFF; }
        .header h1 { margin: 0 0 6px 0; font-size: 24px; letter-spacing: -0.5px; font-weight: 700; }
        .header p { margin: 0; font-size: 13px; color: #0D9488; font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase; }
        .content { padding: 32px 28px; }
        .greeting { font-size: 16px; margin-bottom: 16px; color: #111827; }
        .otp-box { background: #F8FAFC; border: 2px dashed #0D9488; border-radius: 8px; text-align: center; padding: 20px; margin: 24px 0; }
        .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #12304A; margin: 0; }
        .badge { display: inline-block; background-color: #FEF3C7; color: #B45309; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-top: 10px; }
        .instructions { font-size: 14px; color: #334155; line-height: 1.6; margin-bottom: 24px; }
        .footer { padding: 20px 28px; background: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #64748B; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Atlas Retail 360</h1>
          <p>Sport. Plus loin ensemble.</p>
        </div>
        <div class="content">
          <p class="greeting">Bonjour <strong>${adminName}</strong>,</p>
          <p class="instructions">
            Une tentative de connexion à la console d'administration Atlas Retail 360 a été initiée. Veuillez saisir le code de vérification à usage unique ci-dessous :
          </p>
          <div class="otp-box">
            <div class="otp-code">${otpCode}</div>
            <div class="badge">Valable 5 minutes</div>
          </div>
        </div>
        <div class="footer">
          Atlas Retail 360 &bull; Plateforme Décisionnelle Master &bull; Sécurité & Confidentialité
        </div>
      </div>
    </body>
    </html>
  `

  console.log(`\n======================================================`)
  console.log(`[BACKEND ATLAS RETAIL 360 - CODE DE SÉCURITÉ 2FA OTP]`)
  console.log(`Destinataire : ${adminName} <${email}>`)
  console.log(`Code OTP     : ${otpCode}`)
  console.log(`Expiration   : 5 minutes`)
  console.log(`======================================================\n`)

  try {
    if (process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_PASS !== 'votre_mot_de_passe_application_ici') {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'Atlas Retail 360 <no-reply@atlasretail360.com>',
        to: email,
        subject,
        html: htmlContent,
      })
      console.log(`[SMTP] Email OTP envoyé avec succès à ${email}`)
    } else {
      console.log(`[SMTP Notice] Code affiché dans le terminal (ENABLE_EMAIL_LOG_FALLBACK).`)
    }
    return true
  } catch (error) {
    console.error('[SMTP Error] Échec de l\'envoi email :', error)
    return process.env.ENABLE_EMAIL_LOG_FALLBACK === 'true'
  }
}
