// lib/global-provider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getCurrentUser, User, account } from "./appwrite";
import { Platform } from "react-native";

interface GlobalContextType {
  isLogged: boolean;
  user: User | null;
  loading: boolean;
  refetch: () => Promise<User | null>;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

interface GlobalProviderProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ---------- FETCH USER ----------
  const fetchUser = async () => {
    try {
      console.log("GlobalProvider: Fetching user...");
      const currentUser = await getCurrentUser();
      
      if (currentUser) {
        console.log("GlobalProvider: User logged in:", currentUser.email);
        setUser(currentUser);
      } else {
        console.log("GlobalProvider: No user session found");
        setUser(null);
      }
      
      return currentUser;
    } catch (err) {
      console.error("GlobalProvider: fetchUser error:", err);
      setUser(null);
      return null;
    }
  };

  // ---------- HANDLE WEB OAUTH CALLBACK ----------
  const handleWebOAuthCallback = async () => {
    if (Platform.OS !== "web" || typeof window === "undefined") return false;

    try {
      const params = new URLSearchParams(window.location.search);
      const userId = params.get("userId");
      const secret = params.get("secret");

      console.log("GlobalProvider: Checking for OAuth params...", { 
        hasUserId: !!userId, 
        hasSecret: !!secret 
      });

      if (userId && secret) {
        console.log("GlobalProvider: OAuth params found, creating session...");
        
        try {
          // Create session from OAuth redirect
          const session = await account.createSession(userId, secret);
          console.log("GlobalProvider: Session created successfully:", session.$id);

          // Clean URL (remove OAuth params)
          const cleanUrl = window.location.origin + window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);

          return true;
        } catch (sessionError) {
          console.error("GlobalProvider: Failed to create session:", sessionError);
          
          // If session creation fails, it might already exist
          // Try to get current session
          try {
            const existingSession = await account.getSession('current');
            console.log("GlobalProvider: Existing session found:", existingSession.$id);
            
            // Clean URL anyway
            const cleanUrl = window.location.origin + window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
            
            return true;
          } catch (getSessionError) {
            console.error("GlobalProvider: No existing session either:", getSessionError);
            return false;
          }
        }
      }
    } catch (err) {
      console.error("GlobalProvider: Error in OAuth callback handling:", err);
    }

    return false;
  };

  // ---------- INITIALIZE PROVIDER ----------
  useEffect(() => {
    const init = async () => {
      console.log("GlobalProvider: Initializing...");
      setLoading(true);
      
      try {
        // On web, check if we just returned from OAuth and create session
        if (Platform.OS === "web") {
          const hadCallback = await handleWebOAuthCallback();
          if (hadCallback) {
            console.log("GlobalProvider: OAuth callback processed, waiting before fetching user...");
            // Give Appwrite a moment to finalize the session
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
        
        // Fetch user (will work if session exists)
        await fetchUser();
      } catch (err) {
        console.error("GlobalProvider: Initialization error:", err);
      } finally {
        setLoading(false);
        console.log("GlobalProvider: Initialization complete");
      }
    };

    init();
  }, []);

  const isLogged = !!user;

  return (
    <GlobalContext.Provider 
      value={{ 
        isLogged, 
        user, 
        loading, 
        refetch: fetchUser 
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = (): GlobalContextType => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};

export default GlobalProvider;