
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SocialAccount, Platform } from '../types';
import { encryptData, decryptData } from '../utils/security';

interface AccountContextType {
  accounts: SocialAccount[];
  addAccount: (platform: Platform, handle: string, followers: number, following?: number, posts?: number, engagementRate?: string) => Promise<void>;
  removeAccount: (id: string) => void;
  isLoading: boolean;
}

const AccountContext = createContext<AccountContextType | undefined>(undefined);

export const AccountProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load and decrypt accounts on startup
  useEffect(() => {
    const loadAccounts = async () => {
      const stored = localStorage.getItem('secure_accounts');
      if (stored) {
        try {
          const encryptedList = JSON.parse(stored);
          const decryptedList = await Promise.all(
            encryptedList.map(async (acc: any) => {
              if (acc.encryptedData && acc.iv) {
                // Decrypt the sensitive parts (handle, stats)
                const decrypted = await decryptData(acc.encryptedData, acc.iv);
                return { ...acc, ...decrypted };
              }
              return acc;
            })
          );
          setAccounts(decryptedList.filter(a => a !== null));
        } catch (e) {
          console.error("Failed to load accounts", e);
        }
      }
      setIsLoading(false);
    };

    loadAccounts();
  }, []);

  const addAccount = async (platform: Platform, handle: string, followers: number, following?: number, posts?: number, engagementRate?: string) => {
    // 1. Prepare sensitive data
    const sensitiveData = { handle, followers, following, posts, engagementRate };
    
    // 2. Encrypt sensitive data
    const { cipher, iv } = await encryptData(sensitiveData);

    // 3. Create account object (keeps non-sensitive IDs visible for UI lists, but hides details in storage)
    const newAccount: SocialAccount = {
      id: Date.now().toString(),
      platform,
      handle, // Kept in memory state for UI
      followers, // Kept in memory state for UI
      following,
      posts,
      engagementRate,
      encryptedData: cipher, // Persisted
      iv: iv // Persisted
    };

    const updatedAccounts = [...accounts, newAccount];
    setAccounts(updatedAccounts);

    // 4. Persist ONLY the encrypted version
    const toStore = updatedAccounts.map(acc => ({
      id: acc.id,
      platform: acc.platform,
      encryptedData: acc.encryptedData,
      iv: acc.iv
    }));
    
    localStorage.setItem('secure_accounts', JSON.stringify(toStore));
  };

  const removeAccount = (id: string) => {
    const updated = accounts.filter(a => a.id !== id);
    setAccounts(updated);
    
    const toStore = updated.map(acc => ({
      id: acc.id,
      platform: acc.platform,
      encryptedData: acc.encryptedData,
      iv: acc.iv
    }));
    localStorage.setItem('secure_accounts', JSON.stringify(toStore));
  };

  return (
    <AccountContext.Provider value={{ accounts, addAccount, removeAccount, isLoading }}>
      {children}
    </AccountContext.Provider>
  );
};

export const useAccounts = () => {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccounts must be used within an AccountProvider');
  }
  return context;
};
