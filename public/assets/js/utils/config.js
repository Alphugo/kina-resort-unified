// Runtime configuration helpers
// Determines run mode and API base URLs; feature flags for placeholders

export function getRunMode() {
  // Always use real API now that backend uses real Supabase
  return 'api';
}

export function isProduction() {
  // Always treat as development when using local hosting
  return false;
}

export function getApiBase() {
  // Always use local server - use same hostname and port as frontend
  const hostname = window.location.hostname;
  const port = window.location.port || '3000';
  return `http://${hostname}:${port}`;
}

export function getMockBase() {
  // Always use local server for mock API
  const hostname = window.location.hostname;
  const port = window.location.port || '3000';
  return `http://${hostname}:${port}/mock`;
}

export const FEATURE_FLAGS = {
  ai: false,
  weather: false
};



