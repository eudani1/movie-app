// app.config.js
import 'dotenv/config'; // Importa e carrega o .env

export default ({ config }) => {
  return {
    ...config,
    // Define variáveis de ambiente que serão empacotadas no bundle final
    extra: {
      // O valor será lido da variável de ambiente EXPO_PUBLIC_TMDB_API_KEY
      tmdbApiKey: process.env.EXPO_PUBLIC_TMDB_API_KEY, 
      // ... outras variáveis, se houver
    },
  };
};