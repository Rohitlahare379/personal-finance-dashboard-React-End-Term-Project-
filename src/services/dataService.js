import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  orderBy 
} from "firebase/firestore";
import { db } from "./firebase";

// ==========================================
// TRANSACTIONS CRUD
// ==========================================

/**
 * Add a new transaction
 * @param {string} uid - User ID
 * @param {Object} transactionData - { amount, category, type ('income' or 'expense'), timestamp }
 */
export const addTransaction = async (uid, transactionData) => {
  try {
    const docRef = await addDoc(collection(db, "transactions"), {
      ...transactionData,
      uid, // Associate the transaction with the specific user
      createdAt: new Date().toISOString() // Or use Firebase serverTimestamp()
    });
    return { id: docRef.id, ...transactionData, uid };
  } catch (error) {
    console.error("Error adding transaction: ", error);
    throw error;
  }
};

/**
 * Get all transactions for a specific user
 * @param {string} uid - User ID
 */
export const getTransactions = async (uid) => {
  try {
    const q = query(
      collection(db, "transactions"), 
      where("uid", "==", uid)
    );
    const querySnapshot = await getDocs(q);
    const transactions = [];
    querySnapshot.forEach((doc) => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    // Sort transactions properly on client-side to bypass Firebase composite index requirements
    return transactions.sort((a, b) => {
      const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return dateB - dateA;
    });
  } catch (error) {
    console.error("Error getting transactions: ", error);
    throw error;
  }
};

/**
 * Delete a specific transaction
 * @param {string} transactionId - Document ID of the transaction to delete
 */
export const deleteTransaction = async (transactionId) => {
  try {
    const transactionRef = doc(db, "transactions", transactionId);
    await deleteDoc(transactionRef);
    return true;
  } catch (error) {
    console.error("Error deleting transaction: ", error);
    throw error;
  }
};

/**
 * Update an existing transaction
 * @param {string} transactionId - Document ID of the transaction to update
 * @param {Object} updatedData - Data to update e.g., { amount, category, type }
 */
export const updateTransaction = async (transactionId, updatedData) => {
  try {
    const transactionRef = doc(db, "transactions", transactionId);
    await updateDoc(transactionRef, {
      ...updatedData,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating transaction: ", error);
    throw error;
  }
};

// ==========================================
// ASSETS CRUD
// ==========================================

/**
 * Update an existing asset (or create fields if they don't exist)
 * @param {string} assetId - Document ID of the asset
 * @param {Object} updatedData - Data to update e.g., { quantity, avgBuyPrice }
 */
export const updateAsset = async (assetId, updatedData) => {
  try {
    const assetRef = doc(db, "assets", assetId);
    await updateDoc(assetRef, {
      ...updatedData,
      lastUpdated: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating asset: ", error);
    throw error;
  }
};
