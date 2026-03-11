const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  sendEmail,
  sendBulkEmails,
  sendTemplateEmail,
  verifyEmailConfig,
  sendCompetitionNotification
} = require('../controllers/emailController');

const router = express.Router();

router.post(
  '/send',
  protect,
  authorize('admin', 'club'),
  [
    body('to').notEmpty().withMessage('Le destinataire est requis'),
    body('subject').notEmpty().withMessage('Le sujet est requis'),
    validate
  ],
  sendEmail
);

router.post(
  '/send-bulk',
  protect,
  authorize('admin', 'club'),
  [
    body('emails').isArray({ min: 1 }).withMessage('Liste d\'emails requise'),
    validate
  ],
  sendBulkEmails
);

router.post(
  '/send-template',
  protect,
  authorize('admin', 'club'),
  [
    body('to').notEmpty().withMessage('Le destinataire est requis'),
    body('subject').notEmpty().withMessage('Le sujet est requis'),
    body('templateData').notEmpty().withMessage('Les données du template sont requises'),
    validate
  ],
  sendTemplateEmail
);

router.post(
  '/notify-competition',
  protect,
  authorize('admin', 'club'),
  [
    body('emails').isArray({ min: 1 }).withMessage('Liste d\'emails requise'),
    body('competitionName').notEmpty().withMessage('Le nom de la compétition est requis'),
    validate
  ],
  sendCompetitionNotification
);

router.get(
  '/verify',
  protect,
  authorize('admin'),
  verifyEmailConfig
);

module.exports = router;
