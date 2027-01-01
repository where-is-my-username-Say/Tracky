export const VERSION='2.8.0';
/** Development-only gallery. */
export const MOTION_LAB=false;
/** Google sign-in for the website and iPhone version: paste the "Web application" OAuth client ID here. It is public, not a secret. */
export const GOOGLE_CLIENT_ID='1080520786022-f1she1gia6jrat2hd2ut0v85p50q1enp.apps.googleusercontent.com';
/** Set to true after the Android OAuth client is registered with package om.group6.health.preview and the signing fingerprint in docs/GOOGLE-SIGN-IN.md. */
export const GOOGLE_ANDROID_READY=true;
/** Address of the Tracky server (folder server/), such as 'https://api.example.com', with no slash at the end. Empty = there is no server, and the app says so.
 * It is public, not a secret. Never put an AI key in this app: everything here can be read by anyone. Keys belong on the server. Its host must also be added to connect-src in index.html, and to SERVER_HOST in MainActivity.java. */
export const SERVER_URL='';
/** Tracky Pass: the Android app opens with a coupon code. The website and the iPhone version have no Google sign-in yet, so they stay open. false switches the pass off everywhere. */
export const PASS_ON=true;
/** Shows the subscription (1 OMR, paid in person). Off until there are codes with the right number of days for it. */
export const PASS_SUB=false;
/** Where a code is checked. Public, not a secret. Its host is also PASS_HOST in MainActivity.java. */
export const PASS_URL='https://tracky-pass.balochnajool.workers.dev';
