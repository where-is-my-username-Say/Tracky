/** Subtle haptics through the Android shell. Silent when switched off or unsupported. No vibration permission is used. */
let on=true;export const setHaptics=v=>{on=!!v};export const haptic=(k='tap')=>{if(on)try{window.CoreTrackNative?.haptic(k)}catch{}};
