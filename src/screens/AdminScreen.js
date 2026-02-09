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
import { useAuth, ROLES } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { db, SUPER_ADMIN_EMAIL } from '../config/firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

export default function AdminScreen({ navigation }) {
  const { user, userRole } = useAuth();
  const { theme } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'users'));
      const usersData = [];
      querySnapshot.forEach((doc) => {
        usersData.push({ id: doc.id, ...doc.data() });
      });
      setUsers(usersData);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  };

  const changeUserRole = (selectedUser, newRole) => {
    // Validaciones
    if (selectedUser.email === SUPER_ADMIN_EMAIL) {
      Alert.alert('Error', 'No puedes cambiar el rol del Super Admin');
      return;
    }

    if (userRole !== ROLES.SUPER_ADMIN && newRole === ROLES.SUPER_ADMIN) {
      Alert.alert('Error', 'Solo el Super Admin puede asignar este rol');
      return;
    }

    if (userRole !== ROLES.SUPER_ADMIN && selectedUser.role === ROLES.SUPER_ADMIN) {
      Alert.alert('Error', 'No puedes modificar a un Super Admin');
      return;
    }

    Alert.alert(
      'Cambiar Rol',
      `¿Cambiar rol de ${selectedUser.displayName || selectedUser.email} a ${newRole}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'users', selectedUser.id), {
                role: newRole,
              });
              await loadUsers();
              Alert.alert('Éxito', 'Rol actualizado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo actualizar el rol');
            }
          },
        },
      ]
    );
  };

  const showRoleOptions = (selectedUser) => {
    const options = [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Lector', onPress: () => changeUserRole(selectedUser, ROLES.READER) },
      { text: 'Editor', onPress: () => changeUserRole(selectedUser, ROLES.EDITOR) },
      { text: 'Admin', onPress: () => changeUserRole(selectedUser, ROLES.ADMIN) },
    ];

    if (userRole === ROLES.SUPER_ADMIN) {
      options.push({
        text: 'Super Admin',
        onPress: () => changeUserRole(selectedUser, ROLES.SUPER_ADMIN),
      });
    }

    Alert.alert('Seleccionar Rol', `Usuario: ${selectedUser.displayName || selectedUser.email}`, options);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case ROLES.SUPER_ADMIN:
        return '#9B59B6';
      case ROLES.ADMIN:
        return '#E74C3C';
      case ROLES.EDITOR:
        return '#3498DB';
      case ROLES.READER:
        return '#95A5A6';
      default:
        return theme.textSecondary;
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case ROLES.SUPER_ADMIN:
        return '👑 Super Admin';
      case ROLES.ADMIN:
        return '⚙️ Admin';
      case ROLES.EDITOR:
        return '✏️ Editor';
      case ROLES.READER:
        return '👁️ Lector';
      default:
        return role;
    }
  };

  const renderUser = ({ item }) => {
    const isSuperAdmin = item.email === SUPER_ADMIN_EMAIL;
    const canEdit = !isSuperAdmin || userRole === ROLES.SUPER_ADMIN;

    return (
      <TouchableOpacity 
        style={[styles.userItem, { backgroundColor: theme.card }]}
        onPress={() => canEdit && showRoleOptions(item)}
        disabled={!canEdit}
      >
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: theme.text }]}>
            {item.displayName || 'Usuario'}
          </Text>
          <Text style={[styles.userEmail, { color: theme.textSecondary }]}>
            {item.email}
          </Text>
        </View>
        
        <View style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) }]}>
          <Text style={styles.roleText}>{getRoleLabel(item.role)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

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
    headerSubtext: {
      fontSize: 14,
      color: '#FFFFFF',
      marginTop: 5,
    },
    usersList: {
      padding: 10,
    },
    userItem: {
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
    userInfo: {
      flex: 1,
    },
    userName: {
      fontSize: 16,
      fontWeight: '600',
    },
    userEmail: {
      fontSize: 14,
      marginTop: 3,
    },
    roleBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 15,
    },
    roleText: {
      color: '#FFFFFF',
      fontSize: 12,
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
        <Text style={styles.headerText}>Administración</Text>
        <Text style={styles.headerSubtext}>
          Gestiona roles de {users.length} usuarios
        </Text>
      </View>

      {users.length === 0 ? (
        <Text style={styles.emptyText}>No hay usuarios registrados</Text>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUser}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.usersList}
        />
      )}
    </View>
  );
}