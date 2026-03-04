// Configuration management for the application
// In a real build environment (Vite/Next.js), these would come from import.meta.env or process.env

export const config = {
  // Google Maps API Key
  // TOD0: Replace with your actual key from Google Cloud Console
  // Enable: Maps JavaScript API, Geocoding API, Places API
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '', 

  // Google OAuth / Firebase Config
  // TOD0: Replace with your actual Firebase/Supabase config
  auth: {
    enabled: true,
    provider: 'google' // or 'supabase'
  },

  // App Metadata
  appName: 'ADOPTLY',
  version: '2.0.0'
};

export const isMapsReady = () => {
  return config.googleMapsApiKey.length > 0 && !config.googleMapsApiKey.includes('YOUR_');
};