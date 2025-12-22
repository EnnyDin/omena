// app/index.tsx
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGlobalContext } from "@/lib/global-provider";

export default function Index() {
  const { loading, isLogged } = useGlobalContext();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (isLogged) {
      // Redirect to home (tabs)
      router.replace("/(root)/(tabs)");
    } else {
      // Redirect to sign-in
      router.replace("/sign-in");
    }
  }, [loading, isLogged]);

  return (
    <SafeAreaView className="bg-white h-full">
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#0061FF" />
      </View>
    </SafeAreaView>
  );
}