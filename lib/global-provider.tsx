import React, { createContext, useContext, ReactNode, useEffect } from "react";
import { Platform } from "react-native";

import { getCurrentUser, account } from "./appwrite";
import { useAppwrite } from "./useAppwrite";
import { Redirect } from "expo-router";

interface GlobalContextType {
  isLogged: boolean;
  user: User | null;
  loading: boolean;
  refetch: () => void;
}

interface User {
  $id: string;
  name: string;
  email: string;
  avatar: string;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

interface GlobalProviderProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProviderProps) => {
  const {
    data: user,
    loading,
    refetch,
  } = useAppwrite({
    fn: getCurrentUser,
  });

  const isLogged = !!user;

  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const url = window.location.href;
      const urlObj = new URL(url);
      const secret = urlObj.searchParams.get("secret");
      const userId = urlObj.searchParams.get("userId");
      if (secret && userId) {
        account
          .createSession(userId, secret)
          .then(() => {
            refetch();
            window.history.replaceState({}, "", "/");
          })
          .catch(console.error);
      }
    }
  }, [refetch]);

  return (
    <GlobalContext.Provider
      value={{
        isLogged,
        user,
        loading,
        refetch,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = (): GlobalContextType => {
  const context = useContext(GlobalContext);
  if (!context)
    throw new Error("useGlobalContext must be used within a GlobalProvider");

  return context;
};

export default GlobalProvider;
