// app/(root)/_layout.tsx
import { useEffect } from "react";
import { useGlobalContext } from "@/lib/global-provider";
import { Redirect, Slot, useRouter, useSegments } from "expo-router";
import { ActivityIndicator, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppLayout() {
  const { loading, isLogged, user } = useGlobalContext();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return; // Don't do anything while loading

    console.log("Root Layout - Auth State:", { isLogged, loading, segments });

    // If not logged in and trying to access protected routes, redirect to sign-in
    if (!isLogged) {
      console.log("User not logged in, redirecting to sign-in");
      router.replace("/sign-in");
    }
  }, [loading, isLogged, segments]);

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <SafeAreaView className="bg-white h-full">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0061FF" />
          <Text className="text-base font-rubik text-black-300 mt-4">
            Checking authentication...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show loading while redirecting to sign-in
  if (!isLogged) {
    return (
      <SafeAreaView className="bg-white h-full">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0061FF" />
          <Text className="text-base font-rubik text-black-300 mt-4">
            Redirecting to sign in...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // User is authenticated and verified, render child routes
  console.log("User authenticated:", user?.name);
  return <Slot />;
}