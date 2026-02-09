import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth, ROLES } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { getCharts, uploadChart, deleteChart, searchCharts } from '../services/chartService';

export default function ChartsScreen({ navigation }) {
  const { user, hasPermission } = useAuth();
  const { theme } = useTheme();
  const [charts, setCharts] = useState([]);
  const [filteredCharts, setFilteredCharts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadCharts();
  }, []);

  useEffect(() => {
    const filtered = searchCharts(charts, searchText);
    setFilteredCharts(filtered);
  }, [searchText, charts]);

  const loadCharts = async () => {
    try {
      setLoading(true);
      const data = await getCharts();
      setCharts(data);
      setFilteredCharts(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los charts');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadChart = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permiso necesario', 'Necesitamos acceso a tus fotos');
        return;
      }

      const result = await ImagePicker.launchImagePickerAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        Alert.prompt(
          'Título del Chart',
          'Ingresa el nombre de la canción:',
          async (title) => {
            if (title && title.trim()) {
              setUploading(true);
              try {
                await uploadChart(result.assets[0].uri, title.trim(), user.uid);
                await loadCharts();
                Alert.alert('Éxito', 'Chart subido correctamente');
              } catch (error) {
                Alert.alert('Error', 'No se pudo subir el chart');
              } finally {
                setUploading(false);
              }
            }
          }
        );
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const handleDeleteChart = (chart) => {
    Alert.alert(
      'Eliminar Chart',
      `¿Estás seguro de eliminar "${chart.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChart(chart.id, chart.storagePath);
              await loadCharts();
              Alert.alert('Éxito', 'Chart eliminado');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el chart');
            }
          },
        },
      ]
    );
  };

  const renderChart = ({ item }) => (
    <TouchableOpacity 
      style={[styles.chartItem, { backgroundColor: theme.card }]}
      onLongPress={() => hasPermission(ROLES.EDITOR) && handleDeleteChart(item)}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.chartImage} />
      <Text style={[styles.chartTitle, { color: theme.text }]} numberOfLines={2}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      padding: 15,
      backgroundColor: theme.primary,
    },
    searchInput: {
      backgroundColor: '#FFFFFF',
      padding: 12,
      borderRadius: 8,
      fontSize: 16,
    },
    uploadButton: {
      backgroundColor: theme.success,
      padding: 15,
      margin: 15,
      borderRadius: 10,
      alignItems: 'center',
    },
    uploadButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    chartsList: {
      padding: 10,
    },
    chartItem: {
      margin: 5,
      borderRadius: 10,
      overflow: 'hidden',
      shadowColor: theme.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    chartImage: {
      width: '100%',
      height: 200,
      resizeMode: 'cover',
    },
    chartTitle: {
      padding: 10,
      fontSize: 14,
      fontWeight: '600',
    },
    loader: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyText: {
      textAlign: 'center',
      color: theme.textSecondary,
      fontSize: 16,
      marginTop: 50,
    },
  });

  if (loading) {
    return (
      <View style={[styles.container, styles.loader]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar canción..."
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {hasPermission(ROLES.EDITOR) && (
        <TouchableOpacity 
          style={styles.uploadButton} 
          onPress={handleUploadChart}
          disabled={uploading}
        >
          <Text style={styles.uploadButtonText}>
            {uploading ? 'Subiendo...' : '➕ Subir Chart'}
          </Text>
        </TouchableOpacity>
      )}

      {filteredCharts.length === 0 ? (
        <Text style={styles.emptyText}>
          {searchText ? 'No se encontraron resultados' : 'No hay charts disponibles'}
        </Text>
      ) : (
        <FlatList
          data={filteredCharts}
          renderItem={renderChart}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.chartsList}
        />
      )}
    </View>
  );
}