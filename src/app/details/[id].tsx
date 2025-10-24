import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, SafeAreaView, Pressable, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router'; 
import { getMovieDetails, getMovieCredits, getMovieReviews } from '../../api';
import MaterialIcons from '@expo/vector-icons/MaterialIcons'; 


const PRIMARY_COLOR = "#E50914"; 
const BACKGROUND_COLOR = "#141414";
const CARD_BACKGROUND = "#252525";
const RATING_COLOR = "#FFD700"; 
const { height } = Dimensions.get('window'); 

interface DetailProps {
    id: number;
    title: string;
    overview: string;
    poster_path: string;
    backdrop_path: string;
    release_date: string;
    runtime: number;
    vote_average: number;
    genres: { id: number; name: string }[];
}

interface CastProps {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
}

interface ReviewProps {
    id: string;
    author: string;
    content: string;
}

export default function DetailsScreen() {
    const { id } = useLocalSearchParams(); 
    const router = useRouter();
    const movieId = Number(id);

    const [details, setDetails] = useState<DetailProps | null>(null);
    const [cast, setCast] = useState<CastProps[]>([]);
    const [reviews, setReviews] = useState<ReviewProps[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!movieId) return;

        const loadMovieData = async () => {
            try {
                setLoading(true);
                const [movieDetails, movieCredits, movieReviews] = await Promise.all([
                    getMovieDetails(movieId),
                    getMovieCredits(movieId),
                    getMovieReviews(movieId),
                ]);

                if (!movieDetails) {
                    setError(true);
                    return;
                }
                
                setDetails(movieDetails);
                setCast(movieCredits || []);
                setReviews(movieReviews || []);

            } catch (err) {
                console.error("Erro ao carregar dados do filme:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        loadMovieData();
    }, [movieId]);

    if (loading) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={PRIMARY_COLOR} />
                <Text style={styles.loadingText}>Carregando detalhes do filme...</Text>
            </View>
        );
    }

    if (error || !details) {
        return (
            <View style={[styles.container, styles.center]}>
                <Text style={styles.errorText}>Erro ao carregar os detalhes do filme.</Text>
                <Pressable onPress={() => router.back()} style={styles.errorBackButton}>
                    <Text style={styles.backButtonText}>Voltar</Text>
                </Pressable>
            </View>
        );
    }

    const baseImageUrl = 'https://image.tmdb.org/t/p/w500';
    const releaseYear = details.release_date ? new Date(details.release_date).getFullYear() : 'N/A';
    const formattedRuntime = details.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : 'N/A';
    const formattedRating = details.vote_average ? details.vote_average.toFixed(1) : 'N/A';

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* Imagem de Fundo (Backdrop) com botão de voltar sobreposto */}
                <View style={styles.backdropContainer}>
                    {details.backdrop_path && (
                        <Image
                            style={styles.backdrop}
                            source={{ uri: `${baseImageUrl}${details.backdrop_path}` }}
                        />
                    )}
                    <Pressable onPress={() => router.back()} style={styles.backButton}>
                        <MaterialIcons name="arrow-back" size={28} color="#fff" />
                    </Pressable>
                </View>
                
                <View style={styles.contentArea}>
                    
                    {/* Título e Info Básica */}
                    <Text style={styles.movieTitle}>{details.title}</Text>
                    <View style={styles.metadataRow}>
                        <Text style={styles.metadataText}>{releaseYear}</Text>
                        <Text style={styles.metadataSeparator}>|</Text>
                        <Text style={styles.metadataText}>{formattedRuntime}</Text>
                        <Text style={styles.metadataSeparator}>|</Text>
                        <Text style={styles.ratingText}>
                            <MaterialIcons name="star" size={16} color={RATING_COLOR} /> {formattedRating}
                        </Text>
                    </View>

                    <View style={styles.genreContainer}>
                        {details.genres.map(genre => (
                            <View key={genre.id} style={styles.genrePill}>
                                <Text style={styles.genreText}>{genre.name}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Sinopse (Descrição completa) */}
                    <Text style={styles.sectionTitle}>Sinopse</Text>
                    <Text style={styles.overviewText}>{details.overview || 'Sinopse indisponível.'}</Text>

                    {/* Atores / Elenco */}
                    <Text style={styles.sectionTitle}>Elenco Principal</Text>
                    {cast.length > 0 ? (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.castList}>
                            {cast.map(actor => (
                                <View key={actor.id} style={styles.actorCard}>
                                    {actor.profile_path ? (
                                        <Image
                                            style={styles.profileImage}
                                            source={{ uri: `${baseImageUrl}${actor.profile_path}` }}
                                        />
                                    ) : (
                                        <View style={styles.noProfile}>
                                            <MaterialIcons name="person" size={40} color="#777" />
                                        </View>
                                    )}
                                    <Text style={styles.actorName} numberOfLines={2}>{actor.name}</Text>
                                    <Text style={styles.actorCharacter} numberOfLines={2}>{actor.character}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    ) : (
                        <Text style={styles.noDataText}>Informação de elenco indisponível.</Text>
                    )}

                    {/* Comentários / Reviews */}
                    <Text style={styles.sectionTitle}>Comentários ({reviews.length})</Text>
                    {reviews.length > 0 ? (
                        <View>
                            {reviews.slice(0, 3).map((review) => (
                                <View key={review.id} style={styles.reviewCard}>
                                    <Text style={styles.reviewAuthor}>Por: {review.author}</Text>
                                    <Text style={styles.reviewContent} numberOfLines={5}>
                                        {review.content}
                                    </Text>
                                    <Text style={styles.readMore}>Ler mais...</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.noDataText}>Nenhum comentário disponível para este filme.</Text>
                    )}

                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BACKGROUND_COLOR,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#fff',
        marginTop: 10,
    },
    errorText: {
        color: PRIMARY_COLOR,
        fontSize: 18,
        textAlign: 'center',
    },
    errorBackButton: {
        marginTop: 20,
        padding: 10,
        backgroundColor: CARD_BACKGROUND,
        borderRadius: 8,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    
    backdropContainer: {
        width: '100%',
        height: height * 0.35, 
        marginBottom: 20,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.6,
    },
    backButton: {
        position: 'absolute',
        top: 40, 
        left: 15,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderRadius: 20,
        padding: 5,
    },
    
    scrollContent: {
        paddingBottom: 40,
    },
    contentArea: {
        paddingHorizontal: 20,
    },
    
    movieTitle: {
        color: "#fff",
        fontSize: 32,
        fontWeight: "bold",
        marginBottom: 10,
    },
    metadataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    metadataText: {
        color: "#ccc",
        fontSize: 16,
    },
    metadataSeparator: {
        color: '#666',
        marginHorizontal: 8,
        fontSize: 16,
    },
    ratingText: {
        color: RATING_COLOR,
        fontSize: 18,
        fontWeight: 'bold',
    },
    
    genreContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    genrePill: {
        backgroundColor: PRIMARY_COLOR, 
        borderRadius: 5,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginRight: 8,
        marginBottom: 5,
    },
    genreText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    
    // Sinopse
    sectionTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 25,
        marginBottom: 12,
    },
    overviewText: {
        color: '#ccc',
        fontSize: 16,
        lineHeight: 24,
    },

    // Elenco
    castList: {
        paddingVertical: 5,
    },
    actorCard: {
        width: 70,
        marginRight: 15,
        alignItems: 'center',
    },
    profileImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: CARD_BACKGROUND,
        marginBottom: 5,
    },
    noProfile: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: CARD_BACKGROUND,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
    },
    actorName: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'center',
        minHeight: 30,
    },
    actorCharacter: {
        color: '#999',
        fontSize: 10,
        textAlign: 'center',
        minHeight: 25,
    },
    noDataText: {
        color: '#777',
        fontSize: 14,
        textAlign: 'center',
        paddingVertical: 10,
    },
    
    // Comentários
    reviewCard: {
        backgroundColor: CARD_BACKGROUND,
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
    },
    reviewAuthor: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    reviewContent: {
        color: '#aaa',
        fontSize: 14,
        lineHeight: 20,
    },
    readMore: {
        color: PRIMARY_COLOR,
        marginTop: 5,
        fontWeight: 'bold',
        fontSize: 12,
    }
});