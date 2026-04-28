const admin = require('firebase-admin');

const serviceAccount = require('./samarpan-2026-firebase-adminsdk-fbsvc-7c5af4afac.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://samarpan-2026-default-rtdb.firebaseio.com'
  });
}

const db = admin.firestore();

db.settings({ ignoreUndefinedProperties: true });

module.exports = { db, admin };