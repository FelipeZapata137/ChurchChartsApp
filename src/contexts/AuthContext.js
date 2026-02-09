import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, db, SUPER_ADMIN_EMAIL } from '../config/firebase';
import { 
  signInWithCredential, 
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext();

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
  READER: 'reader',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configuración de Google Auth - TEMPORAL (luego lo configuraremos)
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: '421591822923-temp.apps.googleusercontent.com',
    iosClientId: '421591822923-temp.apps.googleusercontent.com',
    androidClientId: '421591822923-temp.apps.googleusercontent.com',
    webClientId: '421591822923-283ba5e6803d051cd513ce.apps.googleusercontent.com',
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        await loadUserRole(firebaseUser.uid);
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential);
    }
  }, [response]);

  const loadUserRole = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        setUserRole(userDoc.data().role);
      } else {
        const newRole = auth.currentUser?.email === SUPER_ADMIN_EMAIL 
          ? ROLES.SUPER_ADMIN 
          : ROLES.READER;
        
        await setDoc(doc(db, 'users', uid), {
          email: auth.currentUser.email,
          displayName: auth.currentUser.displayName,
          role: newRole,
          createdAt: serverTimestamp(),
        });
        setUserRole(newRole);
      }
    } catch (error) {
      console.error('Error loading user role:', error);
    }
  };

  const signInWithGoogle = async () => {
    try {
      await promptAsync();
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const hasPermission = (requiredRole) => {
    const rolePriority = {
      [ROLES.SUPER_ADMIN]: 4,
      [ROLES.ADMIN]: 3,
      [ROLES.EDITOR]: 2,
      [ROLES.READER]: 1,
    };
    return rolePriority[userRole] >= rolePriority[requiredRole];
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        loading,
        signInWithGoogle,
        signOut,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};