# Amazon Clone — React + Vite + Firebase

This is the original Amazon clone migrated from Create React App to Vite and updated to the modular Firebase JavaScript SDK (v11).

## 1. Requirements
- Node.js 20 LTS or newer
- npm
- Internet access to install dependencies and use Firebase/Stripe services

## 2. Run the frontend

Open this folder in VS Code, then run:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

Build check:

```bash
npm run build
npm run preview
```

## 3. Firebase project already configured

The frontend is configured for Firebase project `clone-project-2faf2`.
The configuration is in `src/firebase.js`.

In Firebase Console:
1. Open https://console.firebase.google.com/project/clone-project-2faf2
2. Authentication → Get started → Sign-in method → enable Email/Password.
3. Firestore Database → Create database.
4. Publish the rules in `firestore.rules` (Firestore → Rules).

The app uses Firebase Authentication for registration/login and Firestore for order history.

## 4. Stripe payments (separate backend setup)

The frontend can run without Stripe configured, but checkout payments need a deployed Firebase Cloud Function and your own Stripe test keys.

1. Create/use a Stripe account and copy your TEST publishable key (`pk_test_...`).
2. In the project root, create `.env.local` based on `.env.example`.
3. Set:
   `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key`
   `VITE_API_BASE_URL=https://us-central1-clone-project-2faf2.cloudfunctions.net/api`
4. Install Firebase CLI if needed: `npm install -g firebase-tools`
5. Sign in: `firebase login`
6. Set your Stripe test secret securely (never put it in frontend files):
   `firebase functions:secrets:set STRIPE_SECRET_KEY`
7. Install function dependencies: `cd functions && npm install && cd ..`
8. Deploy: `firebase deploy --only functions`
9. Restart Vite after changing `.env.local`.

The Cloud Function source is in `functions/index.js`. It uses Firebase Functions v2 and reads the Stripe secret from Secret Manager.

Do not use real card details. Use Stripe test mode and Stripe's official test card numbers.

## 5. Important notes
- The frontend and Firebase Authentication/Firestore are separate from Stripe payments. Running `npm run dev` starts only the frontend.
- Firestore rules in this learning project let an authenticated user create orders under their own UID. This is suitable only for a learning/demo app; for production, create orders from a trusted backend after verifying the Stripe PaymentIntent.
- Never publish Stripe secret keys. If an old secret key was committed to a public repository or shared, rotate/revoke it in Stripe.
- Firebase web config/API key identifies the project; protect data with Firebase Security Rules and configure API restrictions where appropriate.
- Product data in this original project is in frontend components, not loaded from Firestore.
