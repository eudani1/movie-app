import axios from 'axios'
import Constants from 'expo-constants'; 

const TMDB_API_KEY = Constants.expoConfig?.extra?.tmdbApiKey ?? "e5b35cd790583ec7ffbbf90ec40a9c60";

if (TMDB_API_KEY === "e5b35cd790583ec7ffbbf90ec40a9c60") {

    console.warn("ALERTA DE SEGURANÇA: Usando a chave de API codificada no código. Por favor, configure o .env e app.config.js.");
}

export const api = axios.create({
    baseURL: "https://api.themoviedb.org/3",
    params:{
        api_key: TMDB_API_KEY, 
        language: "pt-BR"
    }
})

export async function searchMovies(query: string) {
    if (!query) return [];
    try {
        const response = await api.get("/search/movie", {
            params: {
                query: query
            }
        });
        return response.data.results;
    } catch (error) {
        console.error('Error ao buscar filmes:', error);
        return [];
    }
}

export async function getPopularMovies() {
    try {
        const response = await api.get("/movie/popular");
        return response.data.results;
    } catch (error) {
        console.error('Error ao buscar filmes populares:', error);
        return [];
    }
}

export async function getMovieDetails(movieId: number) {
    try {
        const response = await api.get(`/movie/${movieId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching movie details for ID ${movieId}:`, error);
        return null;
    }
}

export async function getMovieCredits(movieId: number) {
    try {
        const response = await api.get(`/movie/${movieId}/credits`);
        return response.data.cast.slice(0, 5); 
    } catch (error) {
        console.error(`Error fetching movie credits for ID ${movieId}:`, error);
        return [];
    }
}

export async function getMovieReviews(movieId: number) {
    try {
        const response = await api.get(`/movie/${movieId}/reviews`);
        return response.data.results;
    } catch (error) {
        console.error(`Error fetching movie reviews for ID ${movieId}:`, error);
        return [];
    }
}