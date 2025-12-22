// lib/appwrite.ts
import { Client, Account, Avatars, OAuthProvider } from "react-native-appwrite";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

export const config = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
  platform: "com.restate.app",
};

// ---------- CLIENT SETUP ----------
export const client = new Client();

client
  .setEndpoint(config.endpoint)
  .setProject(config.projectId)
  .setPlatform(config.platform);

export const account = new Account(client);
export const avatar = new Avatars(client);

// ---------- USER INTERFACE ----------
export interface User {
  $id: string;
  name: string;
  email: string;
  avatar: string;
}

// ---------- LOGIN FUNCTION ----------
export async function login(): Promise<boolean> {
  try {
    // ---------- WEB FLOW ----------
    if (Platform.OS === "web") {
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:8081";
      const redirectUri = `${origin}/`;

      console.log("Web OAuth - Starting with redirect:", redirectUri);

      // Use createOAuth2Token for web too - it returns a URL
      const response = await account.createOAuth2Token(
        OAuthProvider.Google,
        redirectUri,
        redirectUri  // failure URL same as success for simplicity
      );

      if (!response) throw new Error("Failed to create OAuth token");

      // Manually redirect browser to the OAuth URL
      console.log("Redirecting to:", response.toString());
      window.location.href = response.toString();

      // Code won't execute after redirect
      return true;
    }

    // ---------- MOBILE FLOW (iOS/Android) ----------
    const redirectUri = Linking.createURL("/");
    
    console.log("Mobile OAuth - Starting with redirect:", redirectUri);
    
    const response = await account.createOAuth2Token(
      OAuthProvider.Google,
      redirectUri
    );
    
    if (!response) throw new Error("Failed to create OAuth token");

    const browserResult = await WebBrowser.openAuthSessionAsync(
      response.toString(),
      redirectUri
    );

    if (browserResult.type !== "success") {
      throw new Error("OAuth browser flow failed");
    }

    const url = new URL(browserResult.url);
    const secret = url.searchParams.get("secret");
    const userId = url.searchParams.get("userId");

    if (!secret || !userId) {
      throw new Error("Missing OAuth credentials");
    }

    const session = await account.createSession(userId, secret);
    console.log("Mobile session created successfully:", session.$id);
    return true;
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
}

// ---------- LOGOUT FUNCTION ----------
export async function logout(): Promise<boolean> {
  try {
    await account.deleteSession("current");
    console.log("Logged out successfully");
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    return false;
  }
}

// ---------- GET CURRENT USER ----------
export async function getCurrentUser(): Promise<User | null> {
  try {
    console.log("Fetching current user...");
    const result = await account.get();
    
    console.log("User fetched successfully:", result.$id);
    
    if (result.$id) {
      const userAvatar = avatar.getInitials(result.name || "U");
      
      return {
        $id: result.$id,
        name: result.name || "",
        email: result.email || "",
        avatar: userAvatar.toString(),
      };
    }
    
    return null;
  } catch (error: any) {
    // 401 means not logged in - this is expected behavior
    if (error.code === 401 || error.type === "general_unauthorized_scope") {
      console.log("No active session");
      return null;
    }
    
    console.error("GetCurrentUser Error:", error);
    return null;
  }
}

// ---------- GET SESSION ----------
export async function getSession() {
  try {
    const session = await account.getSession('current');
    console.log("Current session:", session.$id);
    return session;
  } catch (error: any) {
    if (error.code === 401) {
      console.log("No active session");
      return null;
    }
    console.error("Get session error:", error);
    return null;
  }
}

// ---------- CHECK SESSION ----------
export async function checkSession(): Promise<boolean> {
  try {
    await account.get();
    return true;
  } catch (error) {
    return false;
  }
}

// ---------- ADDITIONAL APPWRITE FUNCTIONS ----------

// Get latest properties
export async function getLatestProperties() {
  // Your implementation here
  return [];
}

// Get properties with filters
export async function getProperties(params: {
  filter: string;
  query: string;
  limit: number;
}) {
  // Your implementation here
  return [];
}