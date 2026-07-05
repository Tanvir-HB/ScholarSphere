const admin = require('firebase-admin');

// IMPORTANT: Do NOT commit your service account key file to version control.
// This is just a placeholder. You need to replace this with your actual
// service account credentials from Firebase Console.
// Go to Project Settings -> Service Accounts -> Generate New Private Key
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
    : null;

if (serviceAccount) {
    // If newlines were escaped as literal "\n" strings in the .env file, this restores them to actual newlines
    if (serviceAccount.private_key) {
        serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} else {
    console.warn("⚠️ Firebase Admin not initialized. Please configure FIREBASE_SERVICE_ACCOUNT_KEY in .env");
}

module.exports = admin;