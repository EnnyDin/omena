# TODO: Fix Appwrite Image Upload 400 Bad Request Error

## Issues Identified:
1. The `uploadImage` function in `lib/appwrite.ts` has issues with file upload handling
2. File object structure may not match Appwrite's requirements
3. Web upload path needs proper FormData handling
4. Missing proper error handling and debugging

## Tasks:
- [x] 1. Fix the `uploadImage` function to properly handle file uploads
- [x] 2. Add proper file validation and error handling
- [x] 3. Fix MIME type handling in add-property.tsx to use actual file type instead of hardcoded "image/jpeg"

## Plan:
1. Rewrite the `uploadImage` function with:
   - Proper file object structure for react-native-appwrite
   - Correct FormData handling for web uploads
   - Better error messages
   - File size validation
   - Proper MIME type detection

