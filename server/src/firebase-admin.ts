// src/firebase-admin.ts
import * as admin from "firebase-admin";

// Initialize only once - uses environment variables for security
if (!admin.apps.length) {
  try {
    // Check if Firebase credentials are configured
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      console.warn("⚠️ Firebase credentials not configured - Firebase auth will be disabled");
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        } as admin.ServiceAccount),
        projectId,
      });

      console.log("✅ Firebase Admin SDK initialized successfully");
    }
  } catch (error) {
    console.error("❌ Firebase Admin SDK initialization failed:", error);
    // Don't exit in development - allow server to start without Firebase
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}

export default admin;