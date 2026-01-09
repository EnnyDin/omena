# TODO: Fix Appwrite Image Upload and Property Display Issues

## Issues Identified:
1. ✅ Image upload 400 Bad Request error - FIXED
2. ✅ File validation and error handling - FIXED
3. ✅ MIME type handling - FIXED
4. ✅ Document permissions causing 401 errors - FIXED
5. ✅ Properties not appearing on homepage after creation - FIXED

## Completed Tasks:
- [x] 1. Fix the `uploadImage` function to properly handle file uploads
- [x] 2. Add proper file validation and error handling (5MB limit)
- [x] 3. Fix MIME type handling in add-property.tsx to use actual file type
- [x] 4. Update FACILITIES constant to match database enum values
- [x] 5. Fix document permissions (removed explicit permissions, rely on collection-level)
- [x] 6. Fix agent document permissions (allow public read)
- [x] 7. Handle false 401 errors gracefully (document created but SDK can't read back)
- [x] 8. Add useFocusEffect to home page to refetch properties when screen comes into focus
- [x] 9. Update navigation to use router.replace() to force refresh

## Solution Summary:
- Image uploads now work using SDK's storage.createFile()
- Properties are created successfully in database
- 401 errors are handled gracefully (they occur when SDK tries to read back documents with relationships)
- Homepage automatically refreshes when returning from add-property page
- All properties are visible to all users via collection-level permissions

