import { db } from '../config/firebase';
import { getDoc } from 'firebase/firestore';
import { 
  collection, 
  addDoc, 
  getDocs,
  getDoc, 
  updateDoc,
  deleteDoc, 
  doc,
  query,
  where,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';

export const createSet = async (name, userId) => {
  try {
    const setData = {
      name,
      charts: [],
      createdBy: userId,
      createdAt: serverTimestamp(),
      downloadedLocally: false,
    };
    
    const docRef = await addDoc(collection(db, 'sets'), setData);
    return { id: docRef.id, ...setData };
  } catch (error) {
    console.error('Error creating set:', error);
    throw error;
  }
};

export const getUserSets = async (userId) => {
  try {
    const q = query(
      collection(db, 'sets'), 
      where('createdBy', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const sets = [];
    querySnapshot.forEach((doc) => {
      sets.push({ id: doc.id, ...doc.data() });
    });
    
    return sets;
  } catch (error) {
    console.error('Error getting sets:', error);
    throw error;
  }
};

export const updateSet = async (setId, data) => {
  try {
    await updateDoc(doc(db, 'sets', setId), data);
  } catch (error) {
    console.error('Error updating set:', error);
    throw error;
  }
};

export const deleteSet = async (setId) => {
  try {
    await deleteDoc(doc(db, 'sets', setId));
  } catch (error) {
    console.error('Error deleting set:', error);
    throw error;
  }
};

export const addChartToSet = async (setId, chart) => {
  try {
    const setRef = doc(db, 'sets', setId);
    const setDoc = await getDoc(setRef);
    
    if (setDoc.exists()) {
      const currentCharts = setDoc.data().charts || [];
      const newChart = {
        chartId: chart.id,
        title: chart.title,
        imageUrl: chart.imageUrl,
        order: currentCharts.length,
      };
      
      await updateDoc(setRef, {
        charts: [...currentCharts, newChart],
      });
    }
  } catch (error) {
    console.error('Error adding chart to set:', error);
    throw error;
  }
};

export const reorderChartsInSet = async (setId, reorderedCharts) => {
  try {
    await updateDoc(doc(db, 'sets', setId), {
      charts: reorderedCharts.map((chart, index) => ({
        ...chart,
        order: index,
      })),
    });
  } catch (error) {
    console.error('Error reordering charts:', error);
    throw error;
  }
};