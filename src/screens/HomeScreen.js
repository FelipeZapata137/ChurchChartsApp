import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth, ROLES } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function HomeScreen({ navigation }) {
  const { user, userRole, signOut, hasPermission } = useAuth();
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      padding: 20,
      backgroundColor: theme.primary,
    },
    headerText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    userInfo: {
      fontSize: 14,
      color: '#FFFFFF',
      marginTop: 5,
    },
    content: {
      flex: 1,
      padding: 20,
    },
    menuItem: {
      backgroundColor: theme.card,
      padding: 20,
      borderRadius: 10,
      marginBottom: 15,
      shadowColor: theme.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    menuTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    menuSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 5,
    },
    logoutButton: {
      backgroundColor: theme.error,
      padding: 15,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 20,
    },
    logoutText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Church Charts</Text>
        <Text style={styles.userInfo}>
          {user?.displayName} • {userRole}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('Charts')}
        >
          <Text style={styles.menuTitle}>📖 Charts</Text>
          <Text style={styles.menuSubtitle}>
            Ver y buscar cancioneros
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('Sets')}
        >
          <Text style={styles.menuTitle}>🎵 Mis Sets</Text>
          <Text style={styles.menuSubtitle}>
            Crear y organizar sets de canciones
          </Text>
        </TouchableOpacity>

        {hasPermission(ROLES.ADMIN) && (
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('Admin')}
          >
            <Text style={styles.menuTitle}>👥 Administración</Text>
            <Text style={styles.menuSubtitle}>
              Gestionar usuarios y permisos
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.menuTitle}>⚙️ Configuración</Text>
          <Text style={styles.menuSubtitle}>
            Tema, preferencias y más
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}