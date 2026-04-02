import { createContext, useContext, useEffect, useState } from 'react';
import * as React from 'react';
import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, handleFirestoreError, OperationType } from './firebase';
import { User as FirebaseUser } from 'firebase/auth';

interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  bio: string;
  level: number;
  points: number;
  streak: number;
  lastActive: string;
  isValidated: boolean;
  academyStage: 'initial' | 'intermediate' | 'advanced' | 'expert';
  revenue: number;
  businessGrowth: number;
  customerCount: number;
  goalsCompleted: number;
  activityLevel: number;
  isGraduated: boolean;
  graduationBadge?: string;
  graduationDate?: string;
  reputation: number;
  isPremium: boolean;
  whatsapp?: string;
  isVerified?: boolean;
  isAvailable?: boolean;
  currentLocation?: { lat: number; lng: number };
  salesCount?: number;
  offerDescription?: string;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true, isAuthReady: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const path = `users/${user.uid}`;
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setProfile(userDoc.data() as UserProfile);
          } else {
            const newProfile: UserProfile = {
              uid: user.uid,
              displayName: user.displayName || 'Usuario',
              photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
              bio: '',
              level: 1,
              points: 0,
              streak: 0,
              lastActive: new Date().toISOString(),
              isValidated: false,
              academyStage: 'initial',
              revenue: 0,
              businessGrowth: 0,
              customerCount: 0,
              goalsCompleted: 0,
              activityLevel: 0,
              isGraduated: false,
              reputation: 0,
              isPremium: false,
              whatsapp: '',
              isVerified: false,
              isAvailable: false,
              salesCount: 0,
              offerDescription: '',
            };
            await setDoc(doc(db, 'users', user.uid), newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, path);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
      setIsAuthReady(true);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAuthReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
