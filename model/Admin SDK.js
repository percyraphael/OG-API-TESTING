import admin from "firebase-admin";
import axios from "axios";
import { readFileSync } from "fs";

const serviceAccount = JSON.parse(
  readFileSync("./e-store--firebase-adminsdk.json", "utf-8")
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL:
    "https://e-store-3069c-default-rtdb.asia-southeast1.firebasedatabase.app",
});

const uid = "oKASs6gngKZcqxapAxmXw80Zlv62";
const API_KEY = "AIzaSyBas1ArysqKHIyX17Gel9Qdwm67EZW8XNw";

async function getIdTokenForUid(uid) {
  // 1. Create custom token for the specified user UID
  const customToken = await admin.auth().createCustomToken(uid);

  // 2. Exchange the custom token for an ID token
  const idToken = await exchangeCustomTokenForIdToken(customToken, API_KEY);

  return idToken;
}

async function exchangeCustomTokenForIdToken(customToken, apiKey) {
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`;

  try {
    const response = await axios.post(url, {
      token: customToken,
      returnSecureToken: true,
    });

    return response.data.idToken; // this is the ID token you can use for REST API calls
  } catch (error) {
    console.error(
      "Error exchanging custom token for ID token:",
      error.response?.data || error.message
    );
    throw error;
  }
}

// Usage example
(async () => {
  try {
    const idToken = await getIdTokenForUid(uid);
    console.log("ID Token:", idToken);
  } catch (err) {
    console.error("Error getting ID token:", err);
  }
})();

export const db = admin.database();

/*

const db = admin.database();

// example write
db.ref("channels").push({
  name: "General Chat",
  type: "group",
  createdBy: "user123",
  createdAt: Date.now(),
  members: { user123: true, user456: true }
});
*/
