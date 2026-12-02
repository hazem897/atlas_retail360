import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: process.env.SMTP_SECURE === 'true',
  connectionTimeout: 6000,
  greetingTimeout: 6000,
  socketTimeout: 10000,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
})

export async function sendOtpEmail(email: string, adminName: string, otpCode: string): Promise<boolean> {
  const subject = '[Atlas Retail 360] Votre code de sécurité 2FA'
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
            <div class="badge">Valable 1 minute 30 secondes</div>
          </div>
        </div>
        <div class="footer">
          Atlas Retail 360 &bull; Plateforme Décisionnelle Master &bull; Sécurité & Confidentialité
        </div>
      </div>
    </body>
    </html>
  `

  const hasSmtpCredentials =
    Boolean(process.env.SMTP_USER) &&
    Boolean(process.env.SMTP_PASS) &&
    process.env.SMTP_PASS !== 'votre_mot_de_passe_application_ici'

  if (!hasSmtpCredentials) {
    if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_EMAIL_LOG_FALLBACK === 'true') {
      console.info(`[DEV OTP for ${email}] ${otpCode}`)
      return true
    }

    console.error('[SMTP] Credentials are not configured.')
    return false
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'Atlas Retail 360 <no-reply@atlasretail360.com>',
      to: email,
      subject,
      html: htmlContent,
    })
    return true
  } catch (error) {
    console.error('[SMTP Error] Échec de l\'envoi email :', error)
    if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_EMAIL_LOG_FALLBACK === 'true') {
      console.info(`[DEV OTP for ${email}] ${otpCode}`)
      return true
    }

    return false
  }
}

export async function sendAccountCredentialsEmail(
  email: string,
  name: string,
  role: string,
  temporaryPassword: string,
  loginUrl: string
): Promise<boolean> {
  const escapedName = name.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
  const roleLabel: Record<string, string> = {
    MANAGER: 'Manager',
    ZONE_MANAGER: 'Responsable de zone',
  }
  const escapedEmail = email.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
  const escapedPassword = temporaryPassword.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
  const accountRole = roleLabel[role] || role

  const hasSmtpCredentials =
    Boolean(process.env.SMTP_USER) &&
    Boolean(process.env.SMTP_PASS) &&
    process.env.SMTP_PASS !== 'votre_mot_de_passe_application_ici'

  if (!hasSmtpCredentials) {
    console.error('[SMTP] Credentials are not configured.')
    return false
  }

  try {
    const delivery = await transporter.sendMail({
      from: process.env.SMTP_FROM || `Atlas Retail 360 <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Bienvenue chez Atlas Retail 360 — votre accès est prêt',
      text: `ATLAS RETAIL 360
SPORT. PLUS LOIN ENSEMBLE.

Bienvenue, ${name} !

Votre espace ${accountRole} est prêt. Vous pouvez dès maintenant vous connecter à la plateforme Atlas Retail 360.

VOS IDENTIFIANTS
Adresse e-mail : ${email}
Mot de passe temporaire : ${temporaryPassword}

Se connecter : ${loginUrl}

Pour protéger votre compte, gardez ces identifiants confidentiels et modifiez votre mot de passe depuis votre profil après connexion.

Si vous n’attendiez pas cette invitation, contactez l’administrateur de votre organisation.

Atlas Retail 360 · Sport. Plus loin ensemble.`,
      html: `
        <!doctype html>
        <html lang="fr">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="color-scheme" content="light">
            <title>Votre accès Atlas Retail 360</title>
          </head>
          <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#172b3f;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;">
              <tr>
                <td align="center" style="padding:36px 16px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden;">
                    <tr>
                      <td style="padding:30px 36px;background-color:#12304a;background-image:linear-gradient(120deg,#12304a,#0b2238);">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                          <tr>
                            <td style="font-size:23px;font-weight:700;letter-spacing:-0.4px;color:#ffffff;">
                              Atlas Retail <span style="color:#2dd4bf;">360</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-top:6px;color:#fbbf24;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;">
                              Sport. Plus loin ensemble.
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:34px 36px 12px;">
                        <span style="display:inline-block;padding:6px 11px;border:1px solid #ccfbf1;border-radius:999px;background-color:#f0fdfa;color:#0f766e;font-size:11px;font-weight:700;letter-spacing:0.4px;">
                          INVITATION À REJOINDRE LA PLATEFORME
                        </span>
                        <h1 style="margin:20px 0 10px;color:#12304a;font-size:25px;line-height:1.3;">Bienvenue, ${escapedName} !</h1>
                        <p style="margin:0;color:#526477;font-size:15px;line-height:1.7;">
                          Votre espace <strong style="color:#12304a;">${accountRole}</strong> est prêt. Vous pouvez dès maintenant accéder à Atlas Retail 360 avec les identifiants ci-dessous.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:20px 36px 10px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #dbe5ed;border-radius:12px;background-color:#f8fafc;">
                          <tr>
                            <td style="padding:18px 20px 8px;color:#64748b;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                              VOS IDENTIFIANTS DE CONNEXION
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:10px 20px 4px;color:#64748b;font-size:12px;">Adresse e-mail</td>
                          </tr>
                          <tr>
                            <td style="padding:0 20px 14px;color:#12304a;font-size:15px;font-weight:700;word-break:break-word;">${escapedEmail}</td>
                          </tr>
                          <tr>
                            <td style="padding:12px 20px 4px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;">Mot de passe temporaire</td>
                          </tr>
                          <tr>
                            <td style="padding:0 20px 20px;color:#12304a;font-family:Consolas,'Courier New',monospace;font-size:16px;font-weight:700;word-break:break-all;">${escapedPassword}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding:22px 36px 16px;">
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                          <tr>
                            <td align="center" bgcolor="#0d9488" style="border-radius:9px;">
                              <a href="${loginUrl}" target="_blank" style="display:inline-block;padding:14px 28px;border:1px solid #0d9488;border-radius:9px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
                                Accéder à mon espace&nbsp; →
                              </a>
                            </td>
                          </tr>
                        </table>
                        <p style="margin:13px 0 0;color:#64748b;font-size:11px;line-height:1.6;">
                          Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>
                          <a href="${loginUrl}" style="color:#0f766e;word-break:break-all;">${loginUrl}</a>
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 36px 28px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-left:3px solid #f59e0b;background-color:#fffbeb;">
                          <tr>
                            <td style="padding:13px 15px;color:#713f12;font-size:12px;line-height:1.7;">
                              <strong>Conseil de sécurité</strong><br>
                              Gardez ce mot de passe confidentiel et modifiez-le depuis votre profil après votre première connexion.
                            </td>
                          </tr>
                        </table>
                        <p style="margin:20px 0 0;color:#64748b;font-size:12px;line-height:1.7;">
                          Vous n’attendiez pas cette invitation ? Contactez l’administrateur de votre organisation. Ne transférez pas ce message : il contient vos informations de connexion.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding:19px 24px;background-color:#f8fafc;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11px;line-height:1.7;">
                        Atlas Retail 360<br>
                        <span style="color:#64748b;">Sport. Plus loin ensemble.</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    })

    if (!delivery.accepted.some((recipient) =>
      (typeof recipient === 'string' ? recipient : recipient.address).toLowerCase() === email.toLowerCase()
    )) {
      console.error('[SMTP] The mail server did not accept the account recipient.')
      return false
    }

    return true
  } catch (error) {
    console.error('[SMTP Error] Échec de l\'envoi des informations de compte :', error)
    return false
  }
}

export async function sendPasswordResetEmail(email: string, adminName: string, resetUrl: string): Promise<boolean> {
  const hasSmtpCredentials =
    Boolean(process.env.SMTP_USER) &&
    Boolean(process.env.SMTP_PASS) &&
    process.env.SMTP_PASS !== 'votre_mot_de_passe_application_ici'

  if (!hasSmtpCredentials) {
    if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_EMAIL_LOG_FALLBACK === 'true') {
      console.info(`[DEV password reset for ${email}] ${resetUrl}`)
      return true
    }

    console.error('[SMTP] Credentials are not configured.')
    return false
  }

  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }

      return entities[character]
    })

  const escapedName = escapeHtml(adminName)
  const escapedUrl = escapeHtml(resetUrl)

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `Atlas Retail 360 <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Atlas Retail 360 — Réinitialisation de votre mot de passe',
      text: `ATLAS RETAIL 360
SPORT. PLUS LOIN ENSEMBLE.

Bonjour ${adminName},

Une demande de réinitialisation de mot de passe a été effectuée pour votre compte Atlas Retail 360.

Réinitialiser mon mot de passe (lien valable 15 minutes) :
${resetUrl}

Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail. Votre mot de passe actuel reste inchangé.

Atlas Retail 360 · Sport. Plus loin ensemble.`,
      html: `
        <!doctype html>
        <html lang="fr">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="color-scheme" content="light">
            <title>Réinitialisation de mot de passe — Atlas Retail 360</title>
          </head>
          <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#172b3f;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;">
              <tr>
                <td align="center" style="padding:36px 16px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden;">
                    <tr>
                      <td style="padding:30px 36px;background-color:#12304a;background-image:linear-gradient(120deg,#12304a,#0b2238);">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                          <tr>
                            <td style="font-size:23px;font-weight:700;letter-spacing:-0.4px;color:#ffffff;">
                              Atlas Retail <span style="color:#2dd4bf;">360</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-top:6px;color:#fbbf24;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;">
                              Sport. Plus loin ensemble.
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:34px 36px 12px;">
                        <span style="display:inline-block;padding:6px 11px;border:1px solid #ccfbf1;border-radius:999px;background-color:#f0fdfa;color:#0f766e;font-size:11px;font-weight:700;letter-spacing:0.4px;">
                          SÉCURITÉ DU COMPTE · RÉINITIALISATION
                        </span>
                        <h1 style="margin:20px 0 10px;color:#12304a;font-size:24px;line-height:1.3;">Bonjour, ${escapedName}</h1>
                        <p style="margin:0;color:#526477;font-size:15px;line-height:1.7;">
                          Nous avons reçu une demande de réinitialisation de votre mot de passe pour accéder à la plateforme <strong style="color:#12304a;">Atlas Retail 360</strong>.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:16px 36px 8px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #dbe5ed;border-radius:12px;background-color:#f8fafc;">
                          <tr>
                            <td align="center" style="padding:20px 24px;">
                              <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#fef3c7;color:#b45309;font-size:11px;font-weight:700;">
                                Lien sécurisé valable 15 minutes
                              </span>
                              <p style="margin:14px 0 20px;color:#475569;font-size:13px;line-height:1.6;">
                                Cliquez sur le bouton ci-dessous pour définir votre nouveau mot de passe en toute sécurité.
                              </p>
                              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                  <td align="center" bgcolor="#0d9488" style="border-radius:10px;">
                                    <a href="${escapedUrl}" target="_blank" style="display:inline-block;padding:14px 30px;border:1px solid #0d9488;border-radius:10px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
                                      Réinitialiser mon mot de passe&nbsp; →
                                    </a>
                                  </td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding:10px 36px 14px;">
                        <p style="margin:0;color:#64748b;font-size:11px;line-height:1.6;">
                          Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                          <a href="${escapedUrl}" style="color:#0f766e;word-break:break-all;">${escapedUrl}</a>
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 36px 28px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-left:3px solid #f59e0b;background-color:#fffbeb;">
                          <tr>
                            <td style="padding:13px 15px;color:#713f12;font-size:12px;line-height:1.7;">
                              <strong>Conseil de sécurité</strong><br>
                              Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité : votre mot de passe actuel reste inchangé.
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding:19px 24px;background-color:#f8fafc;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11px;line-height:1.7;">
                        Atlas Retail 360<br>
                        <span style="color:#64748b;">Sport. Plus loin ensemble.</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    })

    return true
  } catch (error) {
    console.error('[SMTP Error] Échec de l envoi du lien de réinitialisation :', error)
    if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_EMAIL_LOG_FALLBACK === 'true') {
      console.info(`[DEV password reset for ${email}] ${resetUrl}`)
      return true
    }

    return false
  }
}
