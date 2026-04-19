// ============================================================
// VidyaMitra — config/firebaseAdmin.js
// Initialize Firebase Admin SDK for token verification
// ============================================================
const admin = require("firebase-admin");
const logger = require("./logger");

if (!admin.apps.length) {
  const projectId   = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey  = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  // Warn loudly if any required env var is missing
  if (!projectId || !clientEmail || !privateKey) {
    logger.error("Firebase Admin missing required environment variables", {
      FIREBASE_PROJECT_ID: Boolean(projectId),
      FIREBASE_CLIENT_EMAIL: Boolean(clientEmail),
      FIREBASE_PRIVATE_KEY: Boolean(privateKey),
    });
  } else {
    logger.info(`Firebase Admin initializing with project: ${projectId}`);
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    });
    logger.info("Firebase Admin initialized successfully");
  } catch (err) {
    logger.error(`Firebase Admin initializeApp failed: ${err.message}`);
  }
}

module.exports = admin;
