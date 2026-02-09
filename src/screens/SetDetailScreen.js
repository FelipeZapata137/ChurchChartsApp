import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image 
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { getCharts } from '../services/chartService';
import { addChartToSet, reorderChartsInSet } from '../services/setService';

export default function SetDetailScreen({ route, navigation }) {
  const { setId, setName } = route.params;
  const { theme } = useTheme();
  const [setData, setSetData] = useState(null);
  const [availableCharts, setAvailableCharts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: setName });
    loadSetData();
  }, []);

  const loadSetData = async () => {
    try {
      setLoading(true);
      
      // Cargar datos del set
      const setDoc = await getDoc(doc(db, 'sets', setId));
      if (setDoc.exists()) {
        setSetData({ id: setDoc.id, ...setDoc.data() });
      }
      
      // Cargar charts disponibles
      const charts = await getCharts();
      setAvailableCharts(charts);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChart = () => {
    if (!availableCharts.length) {
      Alert.alert('Sin Charts', 'No hay charts disponibles para agregar');
      return;
    }

    const chartOptions = availableCharts.map(chart => ({
      text: chart.title,
      onPress: async () => {
        try {
          await addChartToSet(setId, chart);
          await loadSetData();
          Alert.alert('Éxito', 'Chart agregado al set');
        } catch (error) {
          Alert.alert('Error', 'No se pudo agregar el chart');
        }
      },
    }));

    chartOptions.unshift({ text: 'Cancelar', style: 'cancel' });

    Alert.alert('Seleccionar Chart', 'Elige un chart para agregar:', chartOptions);
  };

  const handleDownloadSet = () => {
    Alert.alert(
      'Descargar Set',
      'Próximamente: Esta función descargará todos los charts del set para uso offline',
      [{ text: 'OK' }]
    );
  };

  const renderChartInSet = ({ item, index }) => (
    <View style={[styles.chartItem, { backgroundColor: theme.card }]}>
      <Text style={[styles.orderNumber, { color: theme.textSecondary }]}>
        {index + 1}
      </Text>
      <Image source={{ uri: item.imageUrl }} style={styles.chartThumbnail} />
      <Text style={[styles.chartTitle, { color: theme.text }]} numberOfLines={2}>
        {item.title}
      </Text>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    actions: {
      padding: 15,
      flexDirection: 'row',
      gap: 10,
    },
    actionButton: {
      flex: 1,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
    },
    addButton: {
      backgroundColor: theme.success,
    },
    downloadButton: {
      backgroundColor: theme.primary,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    chartsList: {
      padding: 10,
    },
    chartItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      marginVertical: 5,
      marginHorizontal: 10,
      borderRadius: 10,
      shadowColor: theme.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    orderNumber: {
      fontSize: 18,
      fontWeight: 'bold',
      width: 30,
    },
    chartThumbnail: {
      width: 60,
      height: 60,
      borderRadius: 5,
      marginRight: 10,
    },
    chartTitle: {
      flex: 1,
      fontSize: 16,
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
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.addButton]}
          onPress={handleAddChart}
        >
          <Text style={styles.actionButtonText}>➕ Agregar Chart</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.downloadButton]}
          onPress={handleDownloadSet}
        >
          <Text style={styles.actionButtonText}>⬇️ Descargar</Text>
        </TouchableOpacity>
      </View>

      {!setData?.charts || setData.charts.length === 0 ? (
        <Text style={styles.emptyText}>
          Este set está vacío. Agrega charts para comenzar.
        </Text>
      ) : (
        <FlatList
          data={setData.charts}
          renderItem={renderChartInSet}
          keyExtractor={(item, index) => `${item.chartId}-${index}`}
          contentContainerStyle={styles.chartsList}
        />
      )}
    </View>
  );
}