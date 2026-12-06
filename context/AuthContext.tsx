"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session, AuthError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInDemo: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_EMAIL = "demo@koino.app";
const DEMO_PASSWORD = "demo123456";

const MOCK_DEMO_USER: User = {
  id: "demo-user-id",
  aud: "authenticated",
  role: "authenticated",
  email: DEMO_EMAIL,
  email_confirmed_at: new Date().toISOString(),
  phone: "",
  confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: { is_demo: true },
  identities: [],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  is_anonymous: false,
} as User;

const MOCK_DEMO_SESSION: Session = {
  access_token: "mock-demo-token",
  refresh_token: "mock-refresh-token",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: "bearer",
  user: MOCK_DEMO_USER,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      // Check for demo mode in localStorage first (for instant demo login)
      const demoMode = localStorage.getItem("koino-demo-mode") === "true";
      if (demoMode) {
        setSession(MOCK_DEMO_SESSION);
        setUser(MOCK_DEMO_USER);
        setIsDemo(true);
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setSession(session);
        setUser(session.user);
        setIsDemo(session.user.email === DEMO_EMAIL);
      }
      setLoading(false);
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Don't override demo mode if user manually logged in via demo
      const demoMode = localStorage.getItem("koino-demo-mode") === "true";
      if (demoMode && !session) {
        return;
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      setIsDemo(session?.user?.email === DEMO_EMAIL);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error };
  };

  const signInDemo = async () => {
    setSession(MOCK_DEMO_SESSION);
    setUser(MOCK_DEMO_USER);
    setIsDemo(true);
    setLoading(false);
    localStorage.setItem("koino-demo-mode", "true");
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem("koino-demo-mode");
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setSession(null);
      setUser(null);
      setIsDemo(false);
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      loading, 
      isDemo,
      signIn, 
      signUp, 
      signInDemo,
      signOut, 
      resetPassword 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}