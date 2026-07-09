import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import dotenv from "dotenv";

import serviceAccountKey from "./serviceAccountKey.json" with { type: "json" };

dotenv.config();

let auth;

if (process.env.MOCK_FIREBASE === "true") {
  const mockUsers = new Map();
  
  const addMockUser = (uid, email, displayName, photoURL) => {
    mockUsers.set(uid, { uid, email, displayName, photoURL });
  };
  
  // Pre-populate some mock users
  addMockUser("alice_uid", "alice@example.com", "Alice", "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice");
  addMockUser("bob_uid", "bob@example.com", "Bob", "https://api.dicebear.com/7.x/adventurer/svg?seed=Bob");
  addMockUser("charlie_uid", "charlie@example.com", "Charlie", "https://api.dicebear.com/7.x/adventurer/svg?seed=Charlie");

  auth = {
    verifyIdToken: async (token) => {
      if (token && token.startsWith("mock-token:")) {
        const parts = token.split(":");
        const uid = parts[1];
        const email = parts[2] || "";
        const displayName = parts[3] || "";
        const photoURL = parts.slice(4).join(":") || "";
        
        if (uid && !mockUsers.has(uid)) {
          addMockUser(uid, email, displayName, photoURL);
        }
        
        return { uid, email, name: displayName, picture: photoURL };
      }
      throw new Error("Invalid mock token");
    },
    listUsers: async (maxResults) => {
      const usersArray = Array.from(mockUsers.values());
      return {
        users: usersArray.slice(0, maxResults || 10)
      };
    },
    getUser: async (uid) => {
      const user = mockUsers.get(uid);
      if (user) {
        return user;
      }
      throw new Error(`User not found: ${uid}`);
    },
    updateUser: async (uid, properties) => {
      const user = mockUsers.get(uid);
      if (user) {
        const updated = { ...user, ...properties };
        mockUsers.set(uid, updated);
        return updated;
      }
      throw new Error(`User not found: ${uid}`);
    }
  };
} else {
  const app = initializeApp({
    credential: cert(serviceAccountKey),
  });
  auth = getAuth(app);
}

export default auth;
