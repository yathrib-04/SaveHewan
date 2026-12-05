/** Recorded clips found in public/audio at build time, as "lang/id" (see vite.config.ts). */
declare module 'virtual:audio-clips' {
  const clips: string[];
  export default clips;
}
