// lib/appwrite.ts
import { Client, Account, Avatars, OAuthProvider, Databases, ID, Query, Storage } from "react-native-appwrite";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

export const config = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!,
  propertiesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID!,
  agentsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID!,
  reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID!,
  galleriesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID!,
  storageId: process.env.EXPO_PUBLIC_APPWRITE_STORAGE_ID!,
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
export const databases = new Databases(client);
export const storage = new Storage(client);

// ---------- ENUMS ----------
export const PROPERTY_TYPES = [
  "House",
  "Townhome",
  "Condo",
  "Duplexe",
  "Studio",
  "Villa",
  "Apartment",
  "Others"
] as const;

export const FACILITIES = [
  "Laundry",
  "Car Parking",
  "Sports Center",
  "Cutlery",
  "Gym",
  "Swimming pool",
  "Wifi",
  "Pet Center"
] as const;

export type PropertyType = typeof PROPERTY_TYPES[number];
export type Facility = typeof FACILITIES[number];

// ---------- USER INTERFACE ----------
export interface User {
  $id: string;
  name: string;
  email: string;
  avatar: string;
}

// ---------- AGENT INTERFACE ----------
export interface Agent {
  $id: string;
  name: string;
  email: string;
  avatar: string;
  $createdAt?: string;
  $updatedAt?: string;
}

// ---------- GALLERY INTERFACE ----------
export interface Gallery {
  $id: string;
  image: string;
  property?: string;
  $createdAt?: string;
  $updatedAt?: string;
}

// ---------- REVIEW INTERFACE ----------
export interface Review {
  $id: string;
  name: string;
  avatar: string;
  review: string;
  rating: number;
  property?: string;
  $createdAt?: string;
  $updatedAt?: string;
}

// ---------- PROPERTY INTERFACE ----------
export interface Property {
  $id: string;
  name: string;
  address: string;
  type: PropertyType;
  price: number;
  image: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  rating: number;
  facilities: Facility[];
  description: string;
  geolocation: string;
  agent?: Agent | string;
  reviews?: Review[];
  galleries?: Gallery[];
  $createdAt?: string;
  $updatedAt?: string;
}

// ---------- LOGIN FUNCTION ----------
export async function login(): Promise<boolean> {
  try {
    // ---------- WEB FLOW ----------
    if (Platform.OS === "web") {
      // First, check if there's already an active session and clear it
      try {
        const existingSession = await account.getSession('current');
        if (existingSession) {
          console.log("Clearing existing session before OAuth...");
          await account.deleteSession('current');
        }
      } catch (e) {
        // No existing session, that's fine
        console.log("No existing session to clear");
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:8081";
      const redirectUri = `${origin}/`;

      console.log("Web OAuth - Starting with redirect:", redirectUri);

      const response = await account.createOAuth2Token(
        OAuthProvider.Google,
        redirectUri,
        redirectUri
      );

      if (!response) throw new Error("Failed to create OAuth token");

      console.log("Redirecting to:", response.toString());
      window.location.href = response.toString();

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

// ---------- AGENT FUNCTIONS ----------

// Get or create agent for current user
export async function getOrCreateAgent(): Promise<Agent | null> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return null;

    // Try to find existing agent by email
    const result = await databases.listDocuments(
      config.databaseId,
      config.agentsCollectionId,
      [Query.equal("email", currentUser.email), Query.limit(1)]
    );

    if (result.documents.length > 0) {
      return result.documents[0] as unknown as Agent;
    }

    // Create new agent if doesn't exist
    const newAgent = await databases.createDocument(
      config.databaseId,
      config.agentsCollectionId,
      ID.unique(),
      {
        name: currentUser.name,
        email: currentUser.email,
        avatar: currentUser.avatar,
      }
    );

    console.log("Agent created:", newAgent.$id);
    return newAgent as unknown as Agent;
  } catch (error) {
    console.error("Get or create agent error:", error);
    return null;
  }
}

// ---------- PROPERTY FUNCTIONS ----------

// Get latest properties (featured)
export async function getLatestProperties(): Promise<Property[]> {
  try {
    const result = await databases.listDocuments(
      config.databaseId,
      config.propertiesCollectionId,
      [Query.orderDesc("$createdAt"), Query.limit(5)]
    );
    
    return result.documents as unknown as Property[];
  } catch (error) {
    console.error("Get latest properties error:", error);
    return [];
  }
}

// Get properties with filters
export async function getProperties(params: {
  filter: string;
  query: string;
  limit: number;
}): Promise<Property[]> {
  try {
    const queries: string[] = [Query.orderDesc("$createdAt")];
    
    if (params.limit) {
      queries.push(Query.limit(params.limit));
    }
    
    if (params.filter && params.filter !== "All") {
      queries.push(Query.equal("type", params.filter));
    }
    
    if (params.query) {
      queries.push(Query.search("name", params.query));
    }
    
    const result = await databases.listDocuments(
      config.databaseId,
      config.propertiesCollectionId,
      queries
    );
    
    return result.documents as unknown as Property[];
  } catch (error) {
    console.error("Get properties error:", error);
    return [];
  }
}

// Get single property by ID
export async function getPropertyById(id: string): Promise<Property | null> {
  try {
    const result = await databases.getDocument(
      config.databaseId,
      config.propertiesCollectionId,
      id
    );
    
    return result as unknown as Property;
  } catch (error) {
    console.error("Get property by ID error:", error);
    return null;
  }
}

// Create a new property
export async function createProperty(data: {
  name: string;
  address: string;
  type: PropertyType;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image: string;
  facilities: Facility[];
  description: string;
  geolocation: string;
}): Promise<Property | null> {
  try {
    const agent = await getOrCreateAgent();
    
    if (!agent) {
      throw new Error("User not authenticated or agent creation failed");
    }
    
    const result = await databases.createDocument(
      config.databaseId,
      config.propertiesCollectionId,
      ID.unique(),
      {
        ...data,
        rating: 0,
        agent: agent.$id,
      }
    );
    
    console.log("Property created successfully:", result.$id);
    return result as unknown as Property;
  } catch (error) {
    console.error("Create property error:", error);
    return null;
  }
}

// Update a property
export async function updateProperty(
  id: string,
  data: Partial<Property>
): Promise<Property | null> {
  try {
    const result = await databases.updateDocument(
      config.databaseId,
      config.propertiesCollectionId,
      id,
      data
    );
    
    console.log("Property updated successfully:", result.$id);
    return result as unknown as Property;
  } catch (error) {
    console.error("Update property error:", error);
    return null;
  }
}

// Delete a property
export async function deleteProperty(id: string): Promise<boolean> {
  try {
    await databases.deleteDocument(
      config.databaseId,
      config.propertiesCollectionId,
      id
    );
    
    console.log("Property deleted successfully");
    return true;
  } catch (error) {
    console.error("Delete property error:", error);
    return false;
  }
}

// ---------- IMAGE UPLOAD FUNCTION ----------
export async function uploadImage(file: {
  uri: string;
  name: string;
  type: string;
  size: number;
}): Promise<string | null> {
  try {
    console.log("Starting image upload:", file.name, "Size:", file.size, "Type:", file.type);
    
    let uploadedFile;

    // Check if we're on web platform
    const isWeb = typeof window !== "undefined" && Platform.OS === "web";

    if (isWeb) {
      // For web, use direct REST API call with proper FormData
      console.log("Web upload path selected");

      const response = await fetch(file.uri);
      const blob = await response.blob();
      console.log("Blob fetched, size:", blob.size);

      // Get current session token
      const session = await account.getSession('current');
      if (!session) {
        throw new Error("No active session for upload");
      }
      console.log("Session obtained:", session.$id);

      // Generate unique fileId for the upload
      const fileId = ID.unique();
      console.log("Generated fileId:", fileId);

      // Create FormData for direct API call
      const formData = new FormData();
      // @ts-ignore - React Native Web doesn't have proper FormData types
      formData.append('file', blob, file.name);

      // Direct API call to Appwrite - fileId must be in URL path
      const uploadResponse = await fetch(
        `${config.endpoint}/storage/buckets/${config.storageId}/files/${fileId}`,
        {
          method: 'POST',
          headers: {
            'X-Appwrite-Project': config.projectId,
            'X-Appwrite-Session': session.secret || '',
          },
          body: formData,
        }
      );

      console.log("Upload response status:", uploadResponse.status);

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error("Upload failed with response:", errorText);
        throw new Error(`Upload failed: ${uploadResponse.status} - ${errorText}`);
      }

      const uploadResult = await uploadResponse.json();
      console.log("Upload result:", uploadResult);
      uploadedFile = { $id: uploadResult.$id };
    } else {
      // For native platforms (iOS/Android), use react-native-appwrite
      console.log("Native upload path selected");
      
      // Validate file size (Appwrite default limit is 5MB per file)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error(`File size exceeds maximum limit of 5MB. Current size: ${(file.size / (1024 * 1024)).toFixed(2)}MB`);
      }

      // Create file using react-native-appwrite SDK
      uploadedFile = await storage.createFile(
        config.storageId,
        ID.unique(),
        {
          name: file.name,
          type: file.type,
          size: file.size,
          uri: file.uri,
        }
      );
      console.log("File created in storage:", uploadedFile.$id);
    }

    // Get the file view URL
    const fileUrl = storage.getFileView(config.storageId, uploadedFile.$id);
    console.log("Image uploaded successfully. URL:", fileUrl.toString());
    
    return fileUrl.toString();
  } catch (error: any) {
    console.error("Upload image error:", error.message || error);
    if (error.response) {
      console.error("Response data:", error.response);
    }
    return null;
  }
}
