// app/sign-in.tsx
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";

import { login } from "@/lib/appwrite";
import { useGlobalContext } from "@/lib/global-provider";
import icons from "@/constants/icons";
import images from "@/constants/images";

const SignIn = () => {
  const { refetch, loading: userLoading, isLogged } = useGlobalContext();
  const [loggingIn, setLoggingIn] = useState(false);
  const router = useRouter();

  // Redirect to home if already logged in
  useEffect(() => {
    if (!userLoading && isLogged) {
      console.log("User is logged in, redirecting to home...");
      router.replace("/(root)/(tabs)");
    }
  }, [userLoading, isLogged, router]);

  const handleLogin = async () => {
    if (loggingIn) return; // Prevent double clicks
    
    setLoggingIn(true);
    console.log("Starting login process...");

    try {
      const result = await login();

      if (result) {
        console.log("Login successful!");
        
        // For mobile, refetch user immediately after login
        if (Platform.OS !== "web") {
          console.log("Mobile platform - refetching user...");
          await refetch();
          
          // Navigate to home after successful refetch
          router.replace("/(root)/(tabs)");
        }
        // For web, the OAuth redirect will reload the page
        // and global-provider will pick up the session automatically
        // No need to manually refetch or navigate
      } else {
        console.error("Login returned false");
        Alert.alert(
          "Login Failed", 
          "Unable to login. Please try again.",
          [{ text: "OK" }]
        );
        setLoggingIn(false);
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Error", 
        "Something went wrong. Please try again.",
        [{ text: "OK" }]
      );
      setLoggingIn(false);
    }
  };

  // Show loading while checking auth status
  if (userLoading) {
    return (
      <SafeAreaView className="bg-white h-full">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0061FF" />
          <Text className="text-base font-rubik text-black-300 mt-4">
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Don't render sign-in form if already logged in
  if (isLogged) {
    return (
      <SafeAreaView className="bg-white h-full">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0061FF" />
          <Text className="text-base font-rubik text-black-300 mt-4">
            Redirecting...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="bg-white h-full">
      <ScrollView contentContainerClassName="h-full">
        <View className="flex-1">
          {/* Onboarding Image */}
          <View className="w-full h-3/5 justify-center items-center">
            <Image
              source={images.onboarding}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>

          {/* Content Section */}
          <View className="px-10 flex-1 justify-center">
            <Text className="text-base text-center uppercase font-rubik text-black-200">
              Welcome to ReState
            </Text>

            <Text className="text-3xl font-rubik-bold text-black-300 text-center mt-2">
              Let's Get You Closer to {"\n"}
              <Text className="text-primary-300">Your Ideal Home</Text>
            </Text>

            <Text className="text-lg font-rubik text-black-200 text-center mt-12">
              Login to ReState with Google
            </Text>

            {/* Google Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              className={`bg-white shadow-md shadow-zinc-300 rounded-full w-full py-4 mt-5 ${
                loggingIn ? "opacity-50" : ""
              }`}
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 3,
                elevation: 3,
              }}
              disabled={loggingIn}
              activeOpacity={0.7}
            >
              <View className="flex-row items-center justify-center">
                {loggingIn ? (
                  <>
                    <ActivityIndicator size="small" color="#000" />
                    <Text className="text-lg font-rubik-medium text-black-300 ml-2">
                      {Platform.OS === "web" ? "Redirecting..." : "Connecting..."}
                    </Text>
                  </>
                ) : (
                  <>
                    <Image
                      source={icons.google}
                      className="w-5 h-5"
                      resizeMode="contain"
                    />
                    <Text className="text-lg font-rubik-medium text-black-300 ml-2">
                      Continue with Google
                    </Text>
                  </>
                )}
              </View>
            </TouchableOpacity>

            {/* Optional: Terms and Privacy */}
            <Text className="text-xs font-rubik text-black-100 text-center mt-6">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignIn;