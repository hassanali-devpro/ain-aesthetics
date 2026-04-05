
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User as AppUser, Role } from '@/lib/types';
import { useAuth as useFirebaseInstance, useFirestore } from '@/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut,
  createUserWithEmailAndPassword,
  setPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MAIN_SUPER_ADMIN_EMAIL = 'hassanali.devpro@gmail.com';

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
          const userDoc = await getDoc(userDocRef);
          
          let role: Role = 'admin';

          // 1. Primary Bootstrapper logic
          if (firebaseUser.email === MAIN_SUPER_ADMIN_EMAIL) {
            role = 'superadmin';
          } 
          // 2. Check for existing role in their profile
          else if (userDoc.exists()) {
            role = (userDoc.data().role as Role) || 'admin';
          }
          // 3. New user: check for pre-authorization
          else {
             const preAuthQuery = query(
               collection(db, 'users'), 
               where('email', '==', firebaseUser.email), 
               where('isPreAuthorized', '==', true)
             );
             
             try {
               const preAuthSnap = await getDocs(preAuthQuery);
               if (!preAuthSnap.empty) {
                 const preAuthDoc = preAuthSnap.docs[0];
                 role = preAuthDoc.data().role as Role;
                 
                 // Clean up the placeholder/invitation record
                 await deleteDoc(preAuthDoc.ref);
               }
             } catch (e: any) {
               console.warn("Auth: Pre-authorization lookup failed", e);
             }
          }

          const userData: AppUser = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: role,
          };

          // Synchronize/Create user profile in Firestore
          if (!userDoc.exists() || userDoc.data()?.role !== role) {
            await setDoc(userDocRef, {
              ...userData,
              updatedAt: new Date().toISOString(),
              isPreAuthorized: false 
            }, { merge: true });
          }

          setUser(userData);
        } catch (error: any) {
          console.error("Auth: Failed to hydrate user state", error);
          if (error.code === 'permission-denied') {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: 'users/' + firebaseUser.uid,
              operation: 'get'
            }));
          }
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
    // Set persistence to SESSION so user logs out when tab/window is closed
    await setPersistence(auth, browserSessionPersistence);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      // Auto-signup for new users in this clinic scenario
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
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
