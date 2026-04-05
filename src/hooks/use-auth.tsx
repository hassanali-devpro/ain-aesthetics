"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User as AppUser, Role } from '@/lib/types';
import { useAuth as useFirebaseInstance, useFirestore } from '@/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useFirebaseInstance();
  const db = useFirestore();
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          let userDoc = await getDoc(userDocRef);
          
          let role: Role = 'admin';

          // 1. Primary Bootstrapper logic
          if (firebaseUser.email === 'hassanali.devpro@gmail.com') {
            role = 'superadmin';
          } 
          // 2. Pre-authorization check (if userDoc doesn't exist yet)
          else if (!userDoc.exists()) {
             const preAuthQuery = query(collection(db, 'users'), where('email', '==', firebaseUser.email), where('isPreAuthorized', '==', true));
             const preAuthSnap = await getDocs(preAuthQuery);
             if (!preAuthSnap.empty) {
               role = preAuthSnap.docs[0].data().role as Role;
               // Clean up pre-auth doc if it had a different ID
               // Actually, we'll just write the new one with the correct UID
             }
          }
          // 3. Standard role lookup
          else if (userDoc.exists()) {
            role = userDoc.data().role as Role;
          }

          const userData: AppUser = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: role,
          };

          // Synchronize role to Firestore if needed
          if (!userDoc.exists() || userDoc.data().role !== role) {
            await setDoc(userDocRef, userData, { merge: true });
          }

          setUser(userData);
        } catch (error) {
          console.error("Auth hydration error:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        // Simple registration for staff for MVP
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        throw error;
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};