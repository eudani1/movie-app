
import Foundation from "@expo/vector-icons/Foundation";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useState, useCallback } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View, ActivityIndicator, Keyboard } from "react-native";
import { useRouter } from "expo-router"; 
import { getPopularMovies, searchMovies } from "../api";

interface MovieProps {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date: string;
}

const PRIMARY_COLOR = "#E50914"; 
const BACKGROUND_COLOR = "#141414"; 
const CARD_BACKGROUND = "#252525"; 

export default function Index() {
  const [movies, setMovies] = useState<MovieProps[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  
  const router = useRouter();

  const loadPopularMovies = useCallback(async () => {
    setLoading(true);
    setSearchText(''); 
    const results = await getPopularMovies();
    setMovies(results);
    setLoading(false);
  }, []);

  const handleSearch = async () => {
    Keyboard.dismiss();
    if (searchText.trim() === '') {
      loadPopularMovies();
      return;
    }

    setLoading(true);
    const results = await searchMovies(searchText);
    setMovies(results);
    setLoading(false);
  };

  useEffect(() => {
    loadPopularMovies();
  }, [loadPopularMovies]);


  const MovieItem = ({ item }: { item: MovieProps }) => (
    <Pressable
      style={styles.movieItemGrid} 
      onPress={() => {
        router.push({
          pathname: "/details/[id]", 
          params: { id: item.id },
        });
      }}
    >
      {item.poster_path ? (
        <Image
          style={styles.posterPath}
          source={{
            uri: `https://image.tmdb.org/t/p/w500/${item.poster_path}`
          }}
        />
      ) : (
        <View style={styles.noPoster}>
            <Text style={styles.noPosterText}>Sem Poster</Text>
        </View>
      )}
      <Text style={styles.movieTitle} numberOfLines={2}>{item.title}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MOVIES</Text>

      <View style={styles.headerInput}>
        <TextInput
          style={styles.input}
          placeholder="Buscar título..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
        />

        <Pressable onPress={handleSearch} style={styles.searchButton}>
            <Foundation name="magnifying-glass" size={24} color="#fff" />
        </Pressable>
      </View>
      
      {searchText.trim() !== '' && ( 
        <Pressable onPress={loadPopularMovies} style={styles.homeButton}>
            <MaterialIcons name="home" size={20} color="#fff" />
            <Text style={styles.homeButtonText}>Voltar</Text>
        </Pressable>
      )}


      {loading ? (
        <ActivityIndicator size="large" color={PRIMARY_COLOR} style={styles.loadingIndicator} />
      ) : movies.length === 0 && searchText.length > 0 ? (
        <Text style={styles.noResultsText}>Nenhum resultado encontrado para "{searchText}".</Text>
      ) : (
        <FlatList
          numColumns={3} 
          contentContainerStyle={styles.listContent} 
          data={movies}
          keyExtractor={(item) => String(item.id)}
          renderItem={MovieItem}
        />
      )}
    </View>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_COLOR, 
    paddingHorizontal: 15,
    paddingTop: 45,
  },
  title: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 28, 
    textAlign: "center",
    marginBottom: 20,
  },
  headerInput: {
    flexDirection: "row",
    backgroundColor: CARD_BACKGROUND,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    paddingHorizontal: 10,
  },
  searchButton: {
    padding: 5,
  },
  loadingIndicator: {
    marginTop: 50,
  },
  noResultsText: {
    color: '#aaa',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 30,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY_COLOR,
    padding: 10,
    borderRadius: 10,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  homeButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  listContent: {
    paddingBottom: 20,
  },
  movieItemGrid: {
    flex: 1,
    margin: 6,
    // Calcula a largura para caber 3 itens com margem (33.33% - margem)
    maxWidth: '31.33%', 
    alignItems: 'center',
  },
  // FIM ESTILOS DE GRID
  posterPath: {
    width: '100%',
    aspectRatio: 144 / 210,
    borderRadius: 8,
    marginBottom: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  noPoster: {
    width: '100%',
    aspectRatio: 144 / 210,
    borderRadius: 8,
    backgroundColor: CARD_BACKGROUND,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  noPosterText: {
    color: '#777',
    textAlign: 'center',
    fontSize: 12,
  },
  movieTitle: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
    minHeight: 30,
  }
});