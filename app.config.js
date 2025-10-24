import 'dotenv/config'; 

export default ({ config }) => {
  return {
    ...config,
    extra: {
      tmdbApiKey: process.env.EXPO_PUBLIC_TMDB_API_KEY, 
    },
  };
};