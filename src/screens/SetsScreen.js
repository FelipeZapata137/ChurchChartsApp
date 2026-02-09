import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  Alert,
  ActivityIndicator 
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { getUserSets, createSet, deleteSet, updateSet } from '../services/setService';

export default function SetsScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSets();
  }, []);

  const loadSets = async () => {
    try {
      setLoading(true);
      const data = await getUserSets(user.uid);
      setSets(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los sets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSet = () => {
    if (sets.length >= 10) {
      Alert.alert('Límite alcanzado', 'Solo puedes tener máximo 10 sets');
      return;
    }

    Alert.prompt(
      'Nuevo Set',
      'Ingresa el nombre del set:',
      async (name) => {
        if (name && name.trim()) {
          try {
            await createSet(name.trim(), user.uid);
            await loadSets();
            Alert.alert('Éxito', 'Set creado correctamente');
          } catch (error) {
            Alert.alert('Error', 'No se pudo crear el set');
          }
        }
      }
    );
  };

  const handleRenameSet = (set) => {
    Alert.prompt(
      'Renombrar Set',
      'Nuevo nombre:',
      async (newName) => {
        if (newName && newName.trim()) {
          try {
            await updateSet(set.id, { name: newName.trim() });
            await loadSets();
            Alert.alert('Éxito', 'Set renombrado');
          } catch (error) {
            Alert.alert('Error', 'No se pudo renombrar el set');
          }
        }
      },
      'plain-text',
      set.name
    );
  };

  const handleDeleteSet = (set) => {
    Alert.alert(
      'Eliminar Set',
      `¿Estás seguro de eliminar "${set.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSet(set.id);
              await loadSets();
              Alert.alert('Éxito', 'Set eliminado');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el set');
            }
          },
        },
      ]
    );
  };

  const renderSet = ({ item }) => (
    <TouchableOpacity 
      style={[styles.setItem, { backgroundColor: theme.card }]}
      onPress={() => navigation.navigate('SetDetail', { setId: item.id, setName: item.name })}
    >
      <View style={styles.setInfo}>
        <Text style={[styles.setName, { color: theme.text }]}>{item.name}</Text>
        <Text style={[styles.setDetails, { color: theme.textSecondary }]}>
          {item.charts?.length || 0} canciones
        </Text>
      </View>
      
      <View style={styles.setActions}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.primary }]}
          onPress={() => handleRenameSet(item)}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.error }]}
          onPress={() => handleDeleteSet(item)}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    createButton: {
      backgroundColor: theme.success,
      padding: 15,
      margin: 15,
      borderRadius: 10,
      alignItems: 'center',
    },
    createButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    setsList: {
      padding: 10,
    },
    setItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 15,
      marginVertical: 5,
      marginHorizontal: 10,
      borderRadius: 10,
      shadowColor: theme.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    setInfo: {
      flex: 1,
    },
    setName: {
      fontSize: 18,
      fontWeight: '600',
    },
    setDetails: {
      fontSize: 14,
      marginTop: 5,
    },
    setActions: {
      flexDirection: 'row',
      gap: 10,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    actionButtonText: {
      fontSize: 18,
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
      <TouchableOpacity 
        style={styles.createButton} 
        onPress={handleCreateSet}
        disabled={sets.length >= 10}
      >
        <Text style={styles.createButtonText}>
          ➕ Crear Set ({sets.length}/10)
        </Text>
      </TouchableOpacity>

      {sets.length === 0 ? (
        <Text style={styles.emptyText}>
          No tienes sets creados aún
        </Text>
      ) : (
        <FlatList
          data={sets}
          renderItem={renderSet}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.setsList}
        />
      )}
    </View>
  );
}