import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const isMockMode = !process.env.REACT_APP_FIREBASE_API_KEY || process.env.REACT_APP_MOCK_FIREBASE === "true";

let auth;

if (isMockMode) {
  const listeners = new Set();
  
  const getStoredUser = () => {
    try {
      const stored = localStorage.getItem("mock_user");
      if (stored) {
        const u = JSON.parse(stored);
        return {
          ...u,
          getIdToken: async () => `mock-token:${u.uid}:${u.email}:${u.displayName || ""}:${u.photoURL || ""}`,
        };
      }
    } catch (e) {
      console.error("Failed to parse mock user", e);
    }
    return null;
  };

  auth = {
    currentUser: getStoredUser(),
    onAuthStateChanged: (callback) => {
      listeners.add(callback);
      callback(auth.currentUser);
      return () => {
        listeners.delete(callback);
      };
    },
    
    mockRegister: async (email, password) => {
      const uid = "user_" + Math.random().toString(36).substr(2, 9);
      const displayName = email.split("@")[0];
      const photoURL = `https://api.dicebear.com/7.x/adventurer/svg?seed=${displayName}`;
      const user = { uid, email, displayName, photoURL };
      
      localStorage.setItem("mock_user", JSON.stringify(user));
      auth.currentUser = {
        ...user,
        getIdToken: async () => `mock-token:${uid}:${email}:${displayName}:${photoURL}`,
      };
      
      listeners.forEach((cb) => cb(auth.currentUser));
      return { user: auth.currentUser };
    },
    
    mockLogin: async (email, password) => {
      let uid, displayName, photoURL;
      const cleanEmail = email.toLowerCase().trim();
      if (cleanEmail === "alice@example.com") {
        uid = "alice_uid";
        displayName = "Alice";
        photoURL = "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice";
      } else if (cleanEmail === "bob@example.com") {
        uid = "bob_uid";
        displayName = "Bob";
        photoURL = "https://api.dicebear.com/7.x/adventurer/svg?seed=Bob";
      } else if (cleanEmail === "charlie@example.com") {
        uid = "charlie_uid";
        displayName = "Charlie";
        photoURL = "https://api.dicebear.com/7.x/adventurer/svg?seed=Charlie";
      } else {
        uid = "user_" + Math.random().toString(36).substr(2, 9);
        displayName = email.split("@")[0];
        photoURL = `https://api.dicebear.com/7.x/adventurer/svg?seed=${displayName}`;
      }
      
      const user = { uid, email, displayName, photoURL };
      localStorage.setItem("mock_user", JSON.stringify(user));
      auth.currentUser = {
        ...user,
        getIdToken: async () => `mock-token:${uid}:${email}:${displayName}:${photoURL}`,
      };
      
      listeners.forEach((cb) => cb(auth.currentUser));
      return { user: auth.currentUser };
    },
    
    mockLogout: async () => {
      localStorage.removeItem("mock_user");
      auth.currentUser = null;
      listeners.forEach((cb) => cb(null));
    },
    
    mockUpdateProfile: async (profile) => {
      if (auth.currentUser) {
        const stored = JSON.parse(localStorage.getItem("mock_user") || "{}");
        const updated = {
          ...stored,
          displayName: profile.displayName !== undefined ? profile.displayName : stored.displayName,
          photoURL: profile.photoURL !== undefined ? profile.photoURL : stored.photoURL,
        };
        localStorage.setItem("mock_user", JSON.stringify(updated));
        
        auth.currentUser = {
          ...updated,
          getIdToken: async () => `mock-token:${updated.uid}:${updated.email}:${updated.displayName || ""}:${updated.photoURL || ""}`,
        };
        
        listeners.forEach((cb) => cb(auth.currentUser));
      }
    }
  };
} else {
  const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
  };

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
}

export default auth;
