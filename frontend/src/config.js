// Base URL for the backend API (set REACT_APP_API_URL to the Render backend URL).
export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";

// URL of the deployed dashboard app (set REACT_APP_DASHBOARD_URL to the Vercel dashboard URL).
// Used to redirect the user after a successful login.
export const DASHBOARD_URL =
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";
