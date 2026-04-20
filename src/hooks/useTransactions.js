import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { getTransactions, addTransaction, deleteTransaction } from '../services/dataService';

export const useTransactions = () => {
  const { currentUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // useCallback caches the function definition so it doesn't trigger endless re-renders
  const fetchTransactions = useCallback(async () => {
    if (!currentUser?.uid) return;
    setIsLoading(true);
    try {
      const data = await getTransactions(currentUser.uid);
      setTransactions(data);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.uid]);

  // useEffect triggers the fetch automatically on mount and when currentUser changes
  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Abstracted Create Logic
  const addTx = async (txData) => {
    if (!currentUser?.uid) return;
    try {
      await addTransaction(currentUser.uid, txData);
      await fetchTransactions(); // Immediately sync state
    } catch (error) {
      console.error("Error adding transaction", error);
    }
  };

  // Abstracted Delete Logic with Optimistic UI
  const deleteTx = async (txId) => {
    // 1. Instantly update UI for snappy feel
    setTransactions((prev) => prev.filter(tx => tx.id !== txId));
    try {
      // 2. Perform actual backend deletion
      await deleteTransaction(txId);
    } catch (error) {
      console.error("Error deleting", error);
      // 3. Revert if deletion fails
      fetchTransactions();
    }
  };

  // Return the custom hook interface
  return { 
    transactions, 
    isLoading, 
    addTx, 
    deleteTx, 
    refresh: fetchTransactions 
  };
};
