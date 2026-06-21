// Base URL for the backend API.
// Set REACT_APP_API_URL in the deployment environment (e.g. the Render backend URL).
// Falls back to localhost for local development.
export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";
