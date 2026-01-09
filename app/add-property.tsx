// app/(root)/add-property.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import { createProperty, uploadImage, PROPERTY_TYPES, FACILITIES } from "@/lib/appwrite";
import type { PropertyType, Facility } from "@/lib/appwrite";
import icons from "@/constants/icons";

const AddProperty = () => {
  const [loading, setLoading] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageInfo, setImageInfo] = useState<{ uri: string; size: number; type: string } | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    type: "House" as PropertyType,
    price: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    description: "",
    geolocation: "0,0", // Default coordinates
    facilities: [] as Facility[],
  });

  const updateField = (field: string, value: string | PropertyType | Facility[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleFacility = (facility: Facility) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }));
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        
        // Get file size and mime type
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        
        setImageInfo({
          uri: asset.uri,
          size: blob.size,
          type: blob.type || 'image/jpeg',
        });
      }
    } catch (error) {
      console.error("Pick image error:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert("Error", "Please enter property name");
      return;
    }
    if (!formData.address.trim()) {
      Alert.alert("Error", "Please enter property address");
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert("Error", "Please enter property description");
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      Alert.alert("Error", "Please enter valid price");
      return;
    }
    if (!formData.area || parseFloat(formData.area) <= 0) {
      Alert.alert("Error", "Please enter valid area");
      return;
    }
    if (!imageUri) {
      Alert.alert("Error", "Please select a property image");
      return;
    }

    setLoading(true);

    try {
      // Upload image first
      if (!imageInfo) {
        throw new Error("Image information not available");
      }

      const imageUrl = await uploadImage({
        uri: imageInfo.uri,
        name: `property-${Date.now()}.jpg`,
        type: imageInfo.type || "image/jpeg",
        size: imageInfo.size,
      });

      if (!imageUrl) {
        throw new Error("Failed to upload image");
      }

      // Create property
      const property = await createProperty({
        name: formData.name.trim(),
        address: formData.address.trim(),
        type: formData.type,
        price: parseFloat(formData.price),
        bedrooms: parseInt(formData.bedrooms) || 1,
        bathrooms: parseInt(formData.bathrooms) || 1,
        area: parseFloat(formData.area),
        image: imageUrl,
        facilities: formData.facilities,
        description: formData.description.trim(),
        geolocation: formData.geolocation,
      });

      if (property) {
        Alert.alert(
          "Success",
          "Property added successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                // Navigate to home and force refresh
                router.replace("/(root)/(tabs)");
              },
            },
          ]
        );
      } else {
        throw new Error("Failed to create property");
      }
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert("Error", "Failed to add property. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-200">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-2xl">←</Text>
          </TouchableOpacity>
          <Text className="text-xl font-rubik-bold text-black-300">
            Add Property
          </Text>
          <View className="w-6" />
        </View>

        <View className="px-5 py-6">
          {/* Image Picker */}
          <TouchableOpacity
            onPress={pickImage}
            className="w-full h-48 bg-gray-100 rounded-2xl items-center justify-center mb-6"
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                className="w-full h-full rounded-2xl"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center">
                <Text className="text-5xl mb-2">📷</Text>
                <Text className="text-base font-rubik text-black-200">
                  Add Property Photo
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Property Name */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Property Name *
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="e.g., Modern Downtown Apartment"
              value={formData.name}
              onChangeText={(text) => updateField("name", text)}
            />
          </View>

          {/* Address */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Address *
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="e.g., 123 Main St, New York, NY"
              value={formData.address}
              onChangeText={(text) => updateField("address", text)}
            />
          </View>

          {/* Property Type */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Property Type *
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {PROPERTY_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => updateField("type", type)}
                    className={`px-4 py-2 rounded-full ${
                      formData.type === type
                        ? "bg-primary-300"
                        : "bg-gray-100"
                    }`}
                  >
                    <Text
                      className={`font-rubik-medium ${
                        formData.type === type
                          ? "text-white"
                          : "text-black-300"
                      }`}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Price */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Price ($) *
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="e.g., 250000"
              keyboardType="numeric"
              value={formData.price}
              onChangeText={(text) => updateField("price", text)}
            />
          </View>

          {/* Bedrooms, Bathrooms */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <Text className="text-sm font-rubik-medium text-black-300 mb-2">
                Bedrooms *
              </Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
                placeholder="2"
                keyboardType="numeric"
                value={formData.bedrooms}
                onChangeText={(text) => updateField("bedrooms", text)}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-rubik-medium text-black-300 mb-2">
                Bathrooms *
              </Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
                placeholder="2"
                keyboardType="numeric"
                value={formData.bathrooms}
                onChangeText={(text) => updateField("bathrooms", text)}
              />
            </View>
          </View>

          {/* Area */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Area (sq ft) *
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="e.g., 1200.5"
              keyboardType="numeric"
              value={formData.area}
              onChangeText={(text) => updateField("area", text)}
            />
          </View>

          {/* Geolocation */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Geolocation (latitude,longitude)
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="e.g., 40.7128,-74.0060"
              value={formData.geolocation}
              onChangeText={(text) => updateField("geolocation", text)}
            />
          </View>

          {/* Facilities */}
          <View className="mb-4">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Facilities
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {FACILITIES.map((facility) => (
                <TouchableOpacity
                  key={facility}
                  onPress={() => toggleFacility(facility)}
                  className={`px-4 py-2 rounded-full ${
                    formData.facilities.includes(facility)
                      ? "bg-primary-300"
                      : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`font-rubik ${
                      formData.facilities.includes(facility)
                        ? "text-white"
                        : "text-black-300"
                    }`}
                  >
                    {facility}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <View className="mb-6">
            <Text className="text-base font-rubik-medium text-black-300 mb-2">
              Description *
            </Text>
            <TextInput
              className="w-full px-4 py-3 border border-gray-300 rounded-xl font-rubik"
              placeholder="Add property description..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(text) => updateField("description", text)}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            className={`w-full bg-primary-300 py-4 rounded-full items-center ${
              loading ? "opacity-50" : ""
            }`}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-lg font-rubik-bold text-white">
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