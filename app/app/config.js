export const VERSION='2.2.1';
/** Development-only gallery. */
export const MOTION_LAB=false;
/** Google sign-in for the website and iPhone version: paste the "Web application" OAuth client ID here. It is public, not a secret. */
export const GOOGLE_CLIENT_ID='';
/** Set to true after the Android OAuth client is registered with package om.group6.health.preview and the signing fingerprint in docs/GOOGLE-SIGN-IN.md. */
export const GOOGLE_ANDROID_READY=true;
/** Address of the Tracky server (folder server/), such as 'https://api.example.com', with no slash at the end. Empty = there is no server, and the app says so.
 * It is public, not a secret. Never put an AI key in this app: everything here can be read by anyone. Keys belong on the server. Its host must also be added to connect-src in index.html, and to SERVER_HOST in MainActivity.java. */
export const SERVER_URL='';
