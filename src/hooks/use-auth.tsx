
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
  browserSessionPersistence,
  signInAnonymously
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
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
        // Skip logic for anonymous users used during registration check
        if (firebaseUser.isAnonymous) return;

        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          let role: Role | null = null;

          // 1. Check for Main Admin
          if (firebaseUser.email === MAIN_SUPER_ADMIN_EMAIL) {
            role = 'superadmin';
          } 
          // 2. Check existing database profile
          else if (userDoc.exists()) {
            role = (userDoc.data().role as Role);
          }
          // 3. Check for pending pre-authorization (Invitation)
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
                 // Consume the invitation
                 await deleteDoc(preAuthDoc.ref);
               }
             } catch (e: any) {
               console.warn("Auth: Pre-authorization lookup failed", e);
             }
          }

          // SECURITY: If no role is assigned after all checks, they are unauthorized
          if (!role) {
            console.error("Auth: Unauthorized access attempt detected for", firebaseUser.email);
            await signOut(auth);
            setUser(null);
            setIsLoading(false);
            return;
          }

          const userData: AppUser = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: role,
          };

          // Synchronize profile in Firestore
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
    // Strict sign-in only. No auto-creation.
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email: string, password: string) => {
    await setPersistence(auth, browserSessionPersistence);

    // Initial check for authorization before creating Auth account
    if (email !== MAIN_SUPER_ADMIN_EMAIL) {
      // Temporary anonymous sign-in to query pre-auth status
      await signInAnonymously(auth);
      const preAuthQuery = query(
        collection(db, 'users'), 
        where('email', '==', email), 
        where('isPreAuthorized', '==', true)
      );
      const preAuthSnap = await getDocs(preAuthQuery);
      await signOut(auth); // Sign out of anonymous session

      if (preAuthSnap.empty) {
        throw new Error('auth/not-authorized');
      }
    }

    // Proceed with registration if Main Admin or Invitation found
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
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
