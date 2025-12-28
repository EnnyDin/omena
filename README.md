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




```
```
2712
├─ .env.local
├─ .expo
│  ├─ README.md
│  ├─ devices.json
│  └─ types
│     └─ router.d.ts
├─ README.md
├─ app
│  ├─ (root)
│  │  ├─ (tabs)
│  │  │  ├─ _layout.tsx
│  │  │  ├─ explore.tsx
│  │  │  ├─ index.tsx
│  │  │  └─ profile.tsx
│  │  ├─ _layout.tsx
│  │  └─ properties
│  │     └─ [id].tsx
│  ├─ _layout.tsx
│  ├─ global.css
│  └─ sign-in.tsx
├─ app.json
├─ assets
│  ├─ fonts
│  │  ├─ Rubik-Bold.ttf
│  │  ├─ Rubik-ExtraBold.ttf
│  │  ├─ Rubik-Light.ttf
│  │  ├─ Rubik-Medium.ttf
│  │  ├─ Rubik-Regular.ttf
│  │  └─ Rubik-SemiBold.ttf
│  ├─ icons
│  │  ├─ area.png
│  │  ├─ back-arrow.png
│  │  ├─ bath.png
│  │  ├─ bed.png
│  │  ├─ bell.png
│  │  ├─ calendar.png
│  │  ├─ car-park.png
│  │  ├─ chat.png
│  │  ├─ cutlery.png
│  │  ├─ dog.png
│  │  ├─ dumbell.png
│  │  ├─ edit.png
│  │  ├─ filter.png
│  │  ├─ google.png
│  │  ├─ heart.png
│  │  ├─ home.png
│  │  ├─ info.png
│  │  ├─ language.png
│  │  ├─ laundry.png
│  │  ├─ location.png
│  │  ├─ logout.png
│  │  ├─ people.png
│  │  ├─ person.png
│  │  ├─ phone.png
│  │  ├─ right-arrow.png
│  │  ├─ run.png
│  │  ├─ search.png
│  │  ├─ send.png
│  │  ├─ shield.png
│  │  ├─ star.png
│  │  ├─ swim.png
│  │  ├─ wallet.png
│  │  └─ wifi.png
│  ├─ images
│  │  ├─ avatar.png
│  │  ├─ bar-chart.png
│  │  ├─ card-gradient.png
│  │  ├─ favicon.png
│  │  ├─ icon.png
│  │  ├─ japan.png
│  │  ├─ map.png
│  │  ├─ new-york.png
│  │  ├─ no-result.png
│  │  ├─ onboarding.png
│  │  ├─ splash-icon.png
│  │  ├─ splash.png
│  │  └─ white-gradient.png
│  └─ readme
│     ├─ hero.webp
│     ├─ jsmpro.webp
│     └─ videokit.webp
├─ babel.config.js
├─ components
│  ├─ Cards.tsx
│  ├─ Comment.tsx
│  ├─ Filters.tsx
│  ├─ NoResults.tsx
│  └─ Search.tsx
├─ constants
│  ├─ data.ts
│  ├─ icons.ts
│  └─ images.ts
├─ image.d.ts
├─ lib
│  ├─ appwrite.ts
│  ├─ data.ts
│  ├─ global-provider.tsx
│  ├─ seed.ts
│  └─ useAppwrite.ts
├─ metro.config.js
├─ nativewind-env.d.ts
├─ package.json
├─ tailwind.config.js
└─ tsconfig.json

```