import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';

interface CoinContextType {
  totalCoins: number;
  appCoins: number;
  purchasedCoins: number;
  addCoins: (amount: number, type: 'app' | 'purchased') => void;
  spendCoins: (amount: number) => boolean;
  exchangeCoins: (amount: number) => boolean;
}

const CoinContext = createContext<CoinContextType | undefined>(undefined);

export const CoinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateUser } = useAuth();
  const [appCoins, setAppCoins] = useState(0);
  const [purchasedCoins, setPurchasedCoins] = useState(0);

  useEffect(() => {
    if (user) {
      setAppCoins(user.appCoins || 0);
      setPurchasedCoins(user.purchasedCoins || 0);
    } else {
      setAppCoins(0);
      setPurchasedCoins(0);
    }
  }, [user]);

  const addCoins = useCallback((amount: number, type: 'app' | 'purchased') => {
    if (user && amount > 0) {
      if (type === 'app') {
        const newAppCoins = (user.appCoins || 0) + amount;
        updateUser({ ...user, appCoins: newAppCoins });
      } else {
        const newPurchasedCoins = (user.purchasedCoins || 0) + amount;
        updateUser({ ...user, purchasedCoins: newPurchasedCoins });
      }
    }
  }, [user, updateUser]);

  const spendCoins = useCallback((amount: number) => {
    if (user && ((user.appCoins || 0) + (user.purchasedCoins || 0) >= amount)) {
      let remainingAmount = amount;
      let newAppCoins = user.appCoins || 0;
      let newPurchasedCoins = user.purchasedCoins || 0;

      const fromApp = Math.min(remainingAmount, newAppCoins);
      newAppCoins -= fromApp;
      remainingAmount -= fromApp;

      if (remainingAmount > 0) {
        const fromPurchased = Math.min(remainingAmount, newPurchasedCoins);
        newPurchasedCoins -= fromPurchased;
        remainingAmount -= fromPurchased;
      }
      
      if (remainingAmount === 0) {
         updateUser({ ...user, appCoins: newAppCoins, purchasedCoins: newPurchasedCoins });
         return true;
      }
    }
    return false;
  }, [user, updateUser]);

  const exchangeCoins = useCallback((amount: number) => {
    // Allows exchanging from total balance (app coins + purchased coins)
    if (user && ((user.appCoins || 0) + (user.purchasedCoins || 0) >= amount)) {
        let remainingAmount = amount;
        let newAppCoins = user.appCoins || 0;
        let newPurchasedCoins = user.purchasedCoins || 0;

        // Deduct from app coins first (earning), then purchased
        const fromApp = Math.min(remainingAmount, newAppCoins);
        newAppCoins -= fromApp;
        remainingAmount -= fromApp;

        if (remainingAmount > 0) {
            const fromPurchased = Math.min(remainingAmount, newPurchasedCoins);
            newPurchasedCoins -= fromPurchased;
            remainingAmount -= fromPurchased;
        }

        if (remainingAmount === 0) {
            updateUser({ ...user, appCoins: newAppCoins, purchasedCoins: newPurchasedCoins });
            return true;
        }
    }
    return false;
  }, [user, updateUser]);


  return (
    <CoinContext.Provider value={{ 
        totalCoins: appCoins + purchasedCoins, 
        appCoins,
        purchasedCoins,
        addCoins, 
        spendCoins,
        exchangeCoins
    }}>
      {children}
    </CoinContext.Provider>
  );
};

export const useCoins = (): CoinContextType => {
  const context = useContext(CoinContext);
  if (!context) {
    throw new Error('useCoins must be used within a CoinProvider');
  }
  return context;
};