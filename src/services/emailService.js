const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    const emailConfig = {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    };

    if (emailConfig.auth.user && emailConfig.auth.pass) {
      this.transporter = nodemailer.createTransporter(emailConfig);
    } else {
      console.warn('Configuration email manquante. Le service email ne sera pas disponible.');
    }
  }

  async sendEmail({ to, subject, text, html, from }) {
    if (!this.transporter) {
      throw new Error('Service email non configuré. Veuillez configurer EMAIL_USER et EMAIL_PASSWORD dans .env');
    }

    try {
      const mailOptions = {
        from: from || process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        text,
        html
      };

      const info = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: info.messageId,
        response: info.response
      };
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email:', error);
      throw error;
    }
  }

  async sendBulkEmails(emails) {
    if (!this.transporter) {
      throw new Error('Service email non configuré');
    }

    const results = [];

    for (const email of emails) {
      try {
        const result = await this.sendEmail(email);
        results.push({
          to: email.to,
          success: true,
          messageId: result.messageId
        });
      } catch (error) {
        results.push({
          to: email.to,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  async sendTemplateEmail({ to, subject, templateData }) {
    const html = this.generateEmailTemplate(templateData);
    return await this.sendEmail({ to, subject, html });
  }

  generateEmailTemplate({ title, content, buttonText, buttonUrl }) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #4CAF50;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 20px 0;
          }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${title || 'Notification'}</h1>
          </div>
          <div class="content">
            ${content || ''}
            ${buttonText && buttonUrl ? `
              <div style="text-align: center;">
                <a href="${buttonUrl}" class="button">${buttonText}</a>
              </div>
            ` : ''}
          </div>
          <div class="footer">
            <p>Cet email a été envoyé par l'API de gestion de compétitions de palets</p>
            <p>&copy; ${new Date().getFullYear()} DAVID Jeux. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async verifyConnection() {
    if (!this.transporter) {
      return {
        success: false,
        message: 'Service email non configuré'
      };
    }

    try {
      await this.transporter.verify();
      return {
        success: true,
        message: 'Connexion au serveur email réussie'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }
}

module.exports = new EmailService();
