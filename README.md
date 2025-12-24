# Real Estate App

A React Native real estate application built with Expo, featuring property listings, user authentication, and property management.

## Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Appwrite** - Backend services
- **NativeWind** - Styling

## Features

- Google OAuth authentication
- Property listings with search and filters
- Property details with images
- User property creation and editing
- Responsive design

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Create `.env.local` with your Appwrite credentials
4. Run the app: `npx expo start`

## Environment Variables

Create a `.env.local` file with:

```
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
EXPO_PUBLIC_APPWRITE_DATABASE_ID=your_database_id
EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID=your_galleries_id
EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID=your_reviews_id
EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID=your_agents_id
EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID=your_properties_id
```