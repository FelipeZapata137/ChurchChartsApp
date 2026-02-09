import { db, storage } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc,
  query,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

export const uploadChart = async (imageUri, title, userId) => {
  try {
    // Convertir imagen a blob
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Subir a Firebase Storage
    const filename = `charts/${Date.now()}_${title.replace(/\s/g, '_')}.jpg`;
    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    
    // Obtener URL de descarga
    const imageUrl = await getDownloadURL(storageRef);
    
    // Guardar metadata en Firestore
    const chartData = {
      title,
      imageUrl,
      storagePath: filename,
      createdBy: userId,
      createdAt: serverTimestamp(),
    };
    
    const docRef = await addDoc(collection(db, 'charts'), chartData);
    
    return { id: docRef.id, ...chartData };
  } catch (error) {
    console.error('Error uploading chart:', error);
    throw error;
  }
};

export const getCharts = async () => {
  try {
    const q = query(collection(db, 'charts'), orderBy('title', 'asc'));
    const querySnapshot = await getDocs(q);
    
    const charts = [];
    querySnapshot.forEach((doc) => {
      charts.push({ id: doc.id, ...doc.data() });
    });
    
    return charts;
  } catch (error) {
    console.error('Error getting charts:', error);
    throw error;
  }
};

export const deleteChart = async (chartId, storagePath) => {
  try {
    // Eliminar de Storage
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
    
    // Eliminar de Firestore
    await deleteDoc(doc(db, 'charts', chartId));
  } catch (error) {
    console.error('Error deleting chart:', error);
    throw error;
  }
};

export const searchCharts = (charts, searchText) => {
  if (!searchText.trim()) return charts;
  
  const lowerSearch = searchText.toLowerCase();
  return charts.filter(chart => 
    chart.title.toLowerCase().includes(lowerSearch)
  );
};