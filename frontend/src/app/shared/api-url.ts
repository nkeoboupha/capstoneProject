// Replaced at build time with the "define" option: '/api/v1' by default (dev proxy),
// or the backend's full address when Jenkins builds for S3.
declare const API_URL: string;

export const API = API_URL;
