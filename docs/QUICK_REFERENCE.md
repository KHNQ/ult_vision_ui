# Test Cases Feature - Quick Reference Guide

## For Developers

### Quick Start

The test cases feature is already integrated into `ApiKeyManagement.jsx`. Here's what you need to know:

## Backend API Endpoints (Required)

```bash
# 1. List test cases by category
GET /api/testcases/{category}
# Categories: text-search, image-search, crowd-detector, face-detector

# 2. Get test case media
GET /api/testcases/media/{test_case_id}

# 3. Serve media files
GET /api/testcases/serve/{test_case_id}/{media_type}
# media_type: video or image

# 4. Run test case
POST /api/testcases/run/{test_case_id}
```

## State Variables

```javascript
// Available test cases per service
testCases: {
  'text-search': [],
  'image-search': [],
  'crowd-detector': [],
  'face-detector': []
}

// Currently selected test case per service
selectedTestCase: {
  'text-search-test': '',
  'image-search-test': '',
  'crowd-detector-test': '',
  'face-detector-test': ''
}

// Media data for previews
testCaseMedia: {
  'text-search-test': {
    video_url: '',
    video_data: '',
    image_url: '',
    image_data: '',
    title: ''
  }
}

// Loading indicator
loadingTestCases: boolean
```

## Key Functions

```javascript
// Fetch available test cases
fetchTestCasesList(serviceType)
// serviceType: 'text-search', 'image-search', 'crowd-detector', 'face-detector'

// Fetch media for a test case
fetchTestCaseMedia(serviceType, testCaseId)

// Handle test case selection
handleTestCaseSelect(serviceType, testCaseId)

// Execute selected test case
handleRunTestCase(serviceType)
```

## Expected API Responses

### List Test Cases Response
```json
{
  "success": true,
  "category": "text-search",
  "count": 3,
  "testcases": [
    {
      "test_case_id": "textsearch-person-walking-001",
      "title": "Person Walking",
      "category": "textsearch",
      "media_types": ["video"]
    }
  ]
}
```

### Media Information Response
```json
{
  "success": true,
  "test_case_id": "textsearch-person-walking-001",
  "category": "textsearch",
  "title": "Person Walking",
  "video_url": "/api/testcases/serve/textsearch-person-walking-001/video",
  "video_data": "base64_encoded_data...",
  "video_filename": "person-walking.mp4",
  "image_url": null,
  "image_data": null,
  "image_filename": null
}
```

### Run Test Case Response
```json
{
  "success": true,
  "test_case_id": "textsearch-person-walking-001",
  "category": "text-search",
  "search_results": {
    "matches_found": 5,
    "total_frames": 300,
    "processing_time": 2.45,
    "matches": [
      {
        "frame": 120,
        "timestamp": 4.0,
        "similarity": 0.87
      }
    ]
  },
  "output_files": []
}
```

## UI Components Location

```javascript
// Line 70-79: State declarations
// Line 258-354: API handler functions
// Line 356-368: Auto-fetch useEffect hook
// Line 471-509: Endpoint configurations
// Line 986-1091: Test case UI rendering
```

## Adding a New Test Case Service

1. **Add to state**:
```javascript
const [selectedTestCase, setSelectedTestCase] = useState({
  // ...existing
  'new-service-test': '', // ADD THIS
});
```

2. **Add to useEffect**:
```javascript
React.useEffect(() => {
  // ...existing conditions
  else if (activeEndpoint === 'new-service-test') {
    fetchTestCasesList('new-service');
  }
}, [activeEndpoint]);
```

3. **Add endpoint configuration**:
```javascript
'new-service-test': {
  title: 'New Service Test Cases',
  description: 'Description here',
  category: 'Test Cases',
  handler: () => handleRunTestCase('new-service-test'),
  needsFiles: false,
  isTestCase: true,
  serviceType: 'new-service',
}
```

## Testing Checklist

- [ ] Test cases load when clicking on test case section
- [ ] Dropdown populates with available test cases
- [ ] Selecting a test case shows media preview
- [ ] Video/image displays correctly
- [ ] Execute button runs the test case
- [ ] Results display in standard format
- [ ] Error messages show for network issues
- [ ] Loading states work correctly
- [ ] All four service types work

## Common Issues & Solutions

### Test cases not loading
**Check**: Network tab for API call to `/api/testcases/{category}`
**Solution**: Verify backend endpoint exists and returns correct format

### Media preview not showing
**Check**: Console for errors, network tab for media fetch
**Solution**: Verify `/api/testcases/media/{test_case_id}` returns data

### Results not displaying
**Check**: POST request to `/api/testcases/run/{test_case_id}`
**Solution**: Ensure response format matches expected structure

### CORS errors
**Check**: Browser console for CORS messages
**Solution**: Configure backend CORS headers properly

## File Structure

```
video_test_interface/
├── src/
│   └── app/
│       └── dashboard/
│           └── components/
│               └── ApiKeyManagement.jsx  ← Modified file
└── docs/
    ├── TEST_CASES_FEATURE.md           ← Full documentation
    ├── IMPLEMENTATION_SUMMARY.md       ← Implementation details
    ├── TEST_CASES_FLOW.md              ← Visual flow diagrams
    └── QUICK_REFERENCE.md              ← This file
```

## Code Style

- Follow existing component patterns
- Use consistent naming conventions
- Handle errors gracefully
- Show loading states
- Add descriptive comments
- Use TypeScript types if available

## Performance Considerations

- Test cases are fetched only when needed (on endpoint change)
- Media is fetched only after selection
- Results use existing rendering components (no duplication)
- Base64 data is used as fallback to URL-based media

## Security Notes

- All API calls go through configured baseUrl
- No direct file system access
- Media files served through backend endpoints
- Test case execution follows same auth as manual tests

## Debug Mode

Enable console logging:
```javascript
console.log('Test cases:', testCases);
console.log('Selected:', selectedTestCase);
console.log('Media:', testCaseMedia);
```

## Contact & Support

- Review full documentation in `docs/TEST_CASES_FEATURE.md`
- Check implementation details in `docs/IMPLEMENTATION_SUMMARY.md`
- View flow diagrams in `docs/TEST_CASES_FLOW.md`

## Summary

The test cases feature is production-ready and fully integrated. It requires the four backend endpoints to be implemented and will automatically handle the rest of the workflow.

**Remember**: The feature reuses existing result components, so any updates to result rendering automatically apply to test cases too!