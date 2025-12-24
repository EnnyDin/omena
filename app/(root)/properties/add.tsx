import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { TextInput } from "react-native";

import icons from "@/constants/icons";
import { useGlobalContext } from "@/lib/global-provider";
import { createProperty } from "@/lib/appwrite";

const AddProperty = () => {
  const { user } = useGlobalContext();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "house",
    description: "",
    address: "",
    price: "",
    area: "",
    bedrooms: "",
    bathrooms: "",
    rating: "",
    image: "",
  });

  const propertyTypes = [
    "house",
    "townhouse",
    "condo",
    "villa",
    "cottage",
    "studio",
    "apartment",
    "others",
  ];

  const propertyTypeLabels = {
    house: "House",
    townhouse: "Townhouse",
    condo: "Condo",
    villa: "Villa",
    cottage: "Cottage",
    studio: "Studio",
    apartment: "Apartment",
    others: "Others",
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert("Error", "You must be logged in to add a property");
      return;
    }

    // Validate required fields
    if (
      !form.name ||
      !form.description ||
      !form.address ||
      !form.price ||
      !form.area ||
      !form.bedrooms ||
      !form.bathrooms ||
      !form.rating ||
      !form.image
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const propertyData = {
        name: form.name,
        type: form.type,
        description: form.description,
        address: form.address,
        price: parseFloat(form.price),
        area: parseFloat(form.area),
        bedrooms: parseInt(form.bedrooms),
        bathrooms: parseInt(form.bathrooms),
        rating: parseFloat(form.rating),
        image: form.image,
        geolocation: JSON.stringify({
          latitude: 37.7749, // Default coordinates, could be made dynamic
          longitude: -122.4194,
        }),

      };

      await createProperty(propertyData);
      Alert.alert("Success", "Property added successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error("Error creating property:", error);
      Alert.alert("Error", "Failed to add property. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="h-full bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-32 px-7"
      >
        <View className="flex flex-row items-center justify-between mt-5">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
          >
            <Image source={icons.backArrow} className="size-5" />
          </TouchableOpacity>
          <Text className="text-xl font-rubik-bold text-black-300">
            Add Property
          </Text>
          <View className="size-11" />
        </View>

        <View className="mt-8">
          <Text className="text-lg font-rubik-bold text-black-300 mb-4">
            Property Details
          </Text>

          <View className="space-y-4">
            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Property Name *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="Enter property name"
                value={form.name}
                onChangeText={(value) => setForm({ ...form, name: value })}
              />
            </View>

            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Property Type *
              </Text>
              <View className="flex flex-row flex-wrap gap-2">
                {propertyTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setForm({ ...form, type })}
                    className={`px-4 py-2 rounded-full border ${
                      form.type === type
                        ? "bg-primary-300 border-primary-300"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <Text
                      className={`text-sm font-rubik-medium ${
                        form.type === type ? "text-white" : "text-black-300"
                      }`}
                    >
                      {propertyTypeLabels[type as keyof typeof propertyTypeLabels]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Description *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="Enter property description"
                multiline
                numberOfLines={4}
                value={form.description}
                onChangeText={(value) => setForm({ ...form, description: value })}
              />
            </View>

            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Address *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="Enter property address"
                value={form.address}
                onChangeText={(value) => setForm({ ...form, address: value })}
              />
            </View>

            <View className="flex flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                  Price *
                </Text>
                <TextInput
                  className="border border-gray-300 rounded-lg p-3 text-base"
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.price}
                  onChangeText={(value) => setForm({ ...form, price: value })}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                  Area (sqft) *
                </Text>
                <TextInput
                  className="border border-gray-300 rounded-lg p-3 text-base"
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.area}
                  onChangeText={(value) => setForm({ ...form, area: value })}
                />
              </View>
            </View>

            <View className="flex flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                  Bedrooms *
                </Text>
                <TextInput
                  className="border border-gray-300 rounded-lg p-3 text-base"
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.bedrooms}
                  onChangeText={(value) => setForm({ ...form, bedrooms: value })}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                  Bathrooms *
                </Text>
                <TextInput
                  className="border border-gray-300 rounded-lg p-3 text-base"
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.bathrooms}
                  onChangeText={(value) => setForm({ ...form, bathrooms: value })}
                />
              </View>
            </View>

            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Rating (1-5) *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="4.5"
                keyboardType="numeric"
                value={form.rating}
                onChangeText={(value) => setForm({ ...form, rating: value })}
              />
            </View>

            <View>
              <Text className="text-sm font-rubik-medium text-black-200 mb-2">
                Image URL *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="https://example.com/image.jpg"
                value={form.image}
                onChangeText={(value) => setForm({ ...form, image: value })}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            className="bg-primary-300 rounded-lg p-4 mt-8"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-center font-rubik-bold text-lg">
                Add Property
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddProperty;