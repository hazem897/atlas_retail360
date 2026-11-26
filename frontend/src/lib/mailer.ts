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
  const subject = `Atlas Retail 360 - Code de vérification`
  const textContent = `Bonjour,\n\nVous avez demandé à vous connecter à votre espace Atlas Retail 360.\n\nVotre code de vérification est : ${otpCode}\n\nCe code est valable pendant 1 minute 30 secondes.\n\nSi vous n'êtes pas à l'origine de cette tentative de connexion, ignorez cet email.\n\nAtlas Retail 360\nSport. Plus loin ensemble.`

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Atlas Retail 360 - Code de vérification</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F6F8; margin: 0; padding: 24px; color: #111827; }
        .container { max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(18, 48, 74, 0.08); }
        .header { background-color: #12304A; padding: 32px 24px; text-align: center; color: #FFFFFF; }
        .header h1 { margin: 0 0 6px 0; font-size: 24px; font-weight: 700; }
        .header p { margin: 0; font-size: 13px; color: #0D9488; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .content { padding: 32px 28px; line-height: 1.6; }
        .otp-box { background: #F8FAFC; border: 2px dashed #0D9488; border-radius: 8px; text-align: center; padding: 20px; margin: 24px 0; }
        .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #12304A; margin: 0; }
        .badge { display: inline-block; background-color: #FEF3C7; color: #B45309; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-top: 10px; }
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
          <p>Bonjour,</p>
          <p>Vous avez demandé à vous connecter à votre espace Atlas Retail 360.</p>
          <div class="otp-box">
            <div class="otp-code">${otpCode}</div>
            <div class="badge">Ce code est valable pendant 1 minute 30 secondes</div>
          </div>
          <p>Si vous n'êtes pas à l'origine de cette tentative de connexion, ignorez cet email.</p>
          <p style="margin-top: 24px; font-weight: 600; color: #12304A;">
            Atlas Retail 360<br/>
            <span style="color: #0D9488; font-size: 13px;">Sport. Plus loin ensemble.</span>
          </p>
        </div>
        <div class="footer">
          Atlas Retail 360 &bull; Sécurité & Confidentialité
        </div>
      </div>
    </body>
    </html>
  `

  console.log(`\n======================================================`)
  console.log(`[ATLAS RETAIL 360 - EMAIL OTP ENVOYÉ VIA GMAIL]`)
  console.log(`Destinataire : ${adminName} <${email}>`)
  console.log(`Objet        : ${subject}`)
  console.log(`Code OTP     : ${otpCode}`)
  console.log(`Expiration   : 5 minutes`)
  console.log(`======================================================\n`)

  try {
    if (process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_PASS !== 'votre_mot_de_passe_application_ici') {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || `Atlas Retail 360 <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        text: textContent,
        html: htmlContent,
      })
      console.log(`[SMTP] Email envoyé avec succès à ${email}`)
    } else {
      console.log(`[SMTP] Mode simulation activé.`)
    }
    return true
  } catch (error) {
    console.error('[SMTP Error] Échec de l\'envoi email via Gmail :', error)
    return false
  }
}

export async function sendPasswordResetEmail(
  email: string,
  adminName: string,
  resetUrl: string
): Promise<boolean> {
  const subject = `Atlas Retail 360 - Réinitialisation de votre mot de passe`
  const textContent = `Bonjour ${adminName},\n\nVous avez demandé à réinitialiser votre mot de passe administrateur Atlas Retail 360.\n\nCliquez sur ce lien sécurisé (valable 15 minutes) :\n${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, veuillez ignorer ce message.\n\nAtlas Retail 360\nSport. Plus loin ensemble.`

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Atlas Retail 360 - Réinitialisation du mot de passe</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F6F8; margin: 0; padding: 24px; color: #111827; }
        .container { max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(18, 48, 74, 0.08); }
        .header { background-color: #12304A; padding: 32px 24px; text-align: center; color: #FFFFFF; }
        .header h1 { margin: 0 0 6px 0; font-size: 24px; font-weight: 700; }
        .header p { margin: 0; font-size: 13px; color: #0D9488; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .content { padding: 32px 28px; line-height: 1.6; }
        .btn-box { text-align: center; margin: 28px 0; }
        .btn { display: inline-block; background-color: #0D9488; color: #FFFFFF !important; font-weight: 700; font-size: 14px; padding: 14px 28px; border-radius: 8px; text-decoration: none; box-shadow: 0 4px 10px rgba(13, 148, 136, 0.25); }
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
          <p>Bonjour <strong>${adminName}</strong>,</p>
          <p>Vous avez demandé la réinitialisation de votre mot de passe pour l'accès à la plateforme Atlas Retail 360.</p>
          <div class="btn-box">
            <a href="${resetUrl}" class="btn">Réinitialiser mon mot de passe</a>
          </div>
          <p style="font-size: 12px; color: #64748B;">Ce lien de sécurité est valable pendant <strong>15 minutes</strong>. Si le bouton ne fonctionne pas, copiez l'adresse suivante :<br/><span style="word-break: break-all; color: #0D9488;">${resetUrl}</span></p>
          <p style="font-size: 12px; color: #64748B;">Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email en toute sécurité.</p>
          <p style="margin-top: 24px; font-weight: 600; color: #12304A;">
            Atlas Retail 360<br/>
            <span style="color: #0D9488; font-size: 13px;">Sport. Plus loin ensemble.</span>
          </p>
        </div>
        <div class="footer">
          Atlas Retail 360 &bull; Sécurité & Décisionnel BI
        </div>
      </div>
    </body>
    </html>
  `

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || 'Atlas Retail 360 <hazemhazem9089@gmail.com>',
      to: email,
      subject,
      text: textContent,
      html: htmlContent,
    })
    console.log('[SMTP Password Reset] Email envoyé avec succès :', info.messageId)
    return true
  } catch (error) {
    console.error('[SMTP Password Reset] Erreur lors de l envoi :', error)
    return false
  }
}
