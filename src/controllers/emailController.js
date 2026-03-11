const emailService = require('../services/emailService');

exports.sendEmail = async (req, res, next) => {
  try {
    const { to, subject, text, html, from } = req.body;

    if (!to || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Destinataire et sujet requis'
      });
    }

    if (!text && !html) {
      return res.status(400).json({
        success: false,
        message: 'Le contenu de l\'email (text ou html) est requis'
      });
    }

    const result = await emailService.sendEmail({ to, subject, text, html, from });

    res.status(200).json({
      success: true,
      message: 'Email envoyé avec succès',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

exports.sendBulkEmails = async (req, res, next) => {
  try {
    const { emails } = req.body;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Liste d\'emails invalide'
      });
    }

    const results = await emailService.sendBulkEmails(emails);

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    res.status(200).json({
      success: true,
      message: `${successCount} email(s) envoyé(s) avec succès, ${failureCount} échec(s)`,
      data: {
        total: emails.length,
        successCount,
        failureCount,
        results
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.sendTemplateEmail = async (req, res, next) => {
  try {
    const { to, subject, templateData } = req.body;

    if (!to || !subject || !templateData) {
      return res.status(400).json({
        success: false,
        message: 'Destinataire, sujet et données du template requis'
      });
    }

    const result = await emailService.sendTemplateEmail({ to, subject, templateData });

    res.status(200).json({
      success: true,
      message: 'Email envoyé avec succès',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyEmailConfig = async (req, res, next) => {
  try {
    const result = await emailService.verifyConnection();

    res.status(result.success ? 200 : 500).json({
      success: result.success,
      message: result.message
    });
  } catch (error) {
    next(error);
  }
};

exports.sendCompetitionNotification = async (req, res, next) => {
  try {
    const { emails, competitionName, date, ville } = req.body;

    if (!emails || !competitionName) {
      return res.status(400).json({
        success: false,
        message: 'Emails et nom de la compétition requis'
      });
    }

    const templateData = {
      title: 'Nouvelle Compétition',
      content: `
        <h2>Une nouvelle compétition a été créée !</h2>
        <p><strong>Nom:</strong> ${competitionName}</p>
        ${date ? `<p><strong>Date:</strong> ${new Date(date).toLocaleDateString('fr-FR')}</p>` : ''}
        ${ville ? `<p><strong>Ville:</strong> ${ville}</p>` : ''}
        <p>Inscrivez-vous dès maintenant pour participer à cet événement.</p>
      `,
      buttonText: 'S\'inscrire maintenant',
      buttonUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
    };

    const emailList = emails.map(email => ({
      to: email,
      subject: `Nouvelle compétition : ${competitionName}`,
      templateData
    }));

    const results = await Promise.all(
      emailList.map(email => emailService.sendTemplateEmail(email))
    );

    res.status(200).json({
      success: true,
      message: 'Notifications envoyées avec succès',
      data: {
        total: emails.length,
        results
      }
    });
  } catch (error) {
    next(error);
  }
};
