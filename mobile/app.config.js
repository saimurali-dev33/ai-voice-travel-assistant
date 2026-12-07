// Extends app.json. The Google Maps key comes from the environment so no key is committed.
// Without a key the build still works; Android map tiles are simply blank.
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    config: {
      ...(config.android && config.android.config),
      googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY || 'GOOGLE_MAPS_KEY_NOT_SET' },
    },
  },
});
