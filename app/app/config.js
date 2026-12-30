export const VERSION='2.1.1';
/** Development-only gallery. */
export const MOTION_LAB=false;
/** Google sign-in for the website and iPhone version: paste the "Web application" OAuth client ID here. It is public, not a secret. */
export const GOOGLE_CLIENT_ID='';
/** Set to true after the Android OAuth client is registered with package om.group6.health.preview and the signing fingerprint in docs/GOOGLE-SIGN-IN.md. */
export const GOOGLE_ANDROID_READY=true;
/** Address of the server function that reviews a recipe with AI. Empty = not connected, and the app says so.
 * Never put an AI key in this app: everything here can be read by anyone. The key belongs on the server behind this address. Its host must also be added to connect-src in index.html. */
export const REVIEW_URL='';
