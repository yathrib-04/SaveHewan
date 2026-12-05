// Judge/demo mode. On only when the page was opened with ?demo=1 in the URL, so nothing
// demo-related is ever visible on her phone during normal use. Read once at start-up:
// Quick exit rewrites the URL to "/", and the flag must survive that until the next reload.
export const DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).get('demo') === '1';
