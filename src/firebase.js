import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBdmu59EzXJD1RCqDXtxeEMxdegruYBcnk",
  authDomain: "clone-project-2faf2.firebaseapp.com",
  projectId: "clone-project-2faf2",
  storageBucket: "clone-project-2faf2.firebasestorage.app",
  messagingSenderId: "960972715728",
  appId: "1:960972715728:web:ea7fcfce209803e43410d5",
  measurementId: "G-P44J2WX5F3",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics is optional and is not available in every browser/environment.
export let analytics = null;
isSupported()
  .then((supported) => {
    if (supported) analytics = getAnalytics(app);
  })
  .catch(() => {
    // The application can run without Analytics.
  });

export default app;
