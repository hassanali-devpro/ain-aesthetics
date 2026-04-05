
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppUser, Role } from '@/lib/types';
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

          if (firebaseUser.email === MAIN_SUPER_ADMIN_EMAIL) {
            role = 'superadmin';
          } 
          else if (userDoc.exists()) {
            role = (userDoc.data().role as Role) || 'admin';
          }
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
    await setPersistence(auth, browserSessionPersistence);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      // Better error detection for auto-signup
      if (error.code === 'auth/user-not-found') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        // In some Firebase versions, invalid-credential is ambiguous.
        // We try to create the user; if it fails with 'email-already-in-use', 
        // we know it was just an incorrect password for an existing account.
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (createError: any) {
          if (createError.code === 'auth/email-already-in-use') {
             // Map back to a password error for the UI
             throw new Error('auth/wrong-password');
          }
          throw createError;
        }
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
