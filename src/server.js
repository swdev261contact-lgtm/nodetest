require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/database');
const fs = require('fs');
const path = require('path');
const Admin = require('./models/Admin');

const PORT = process.env.PORT || 5000;

const uploadDir = process.env.UPLOAD_PATH || 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const createDefaultAdmin = async () => {
  try {
    const existingAdmin = await Admin.findOne({ email: 'admin@davidjeux.com' });

    if (!existingAdmin) {
      await Admin.create({
        nom: 'Administrateur',
        email: 'admin@davidjeux.com',
        password: 'admin123'
      });
      console.log('✓ Compte admin par défaut créé (admin@davidjeux.com / admin123)');
    }
  } catch (error) {
    console.error('Erreur lors de la création du compte admin:', error.message);
  }
};

const startServer = async () => {
  await connectDB();
  await createDefaultAdmin();

  const server = app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT} en mode ${process.env.NODE_ENV || 'development'}`);
  });

  process.on('unhandledRejection', (err, promise) => {
    console.log(`Erreur non gérée: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();
