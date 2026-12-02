export function resolveApiConfig({
  apiBaseUrl,
  demoMode,
} = {}) {
  return {
    apiBaseUrl: (apiBaseUrl || 'http://localhost:5080').replace(/\/+$/, ''),
    demoMode: demoMode === 'true',
  };
}
