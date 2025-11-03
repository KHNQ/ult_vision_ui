# Test Cases Feature Documentation

## Overview

The Test Cases feature provides a streamlined way to demonstrate and test the video analysis API services without manually uploading files. Each service (Text Search, Image Search, Crowd Detector, Face Detector) has pre-configured test cases that showcase the capabilities of the API.

## Features

- **Pre-configured Test Cases**: Select from curated test cases for each service
- **Automatic Media Loading**: Test case media (videos/images) are automatically fetched from the server
- **Live Preview**: View the input media before running the test
- **Same Result Format**: Results are displayed using the same UI components as manual tests
- **No File Upload Required**: All media is stored on the server

## Architecture

### Frontend Components

The test cases feature is integrated into the `ApiKeyManagement.jsx` component with the following additions:

1. **State Management**:
   ```javascript
   - testCases: Object storing available test cases for each service type
   - selectedTestCase: Object tracking which test case is selected per service
   - testCaseMedia: Object storing fetched media data for preview
   - loadingTestCases: Boolean indicating if test cases are being fetched
   ```

2. **API Integration**:
   - `fetchTestCasesList(serviceType)`: Fetches available test cases for a service
   - `fetchTestCaseMedia(serviceType, testCaseId)`: Fetches media files for preview
   - `handleTestCaseSelect(serviceType, testCaseId)`: Handles test case selection
   - `handleRunTestCase(serviceType)`: Executes the selected test case

3. **UI Components**:
   - Dropdown menu for test case selection
   - Media preview section (video/image)
   - Run button to execute the test
   - Results display using existing result components

## Backend API Endpoints

### 1. List Test Cases by Category

**Endpoint**: `GET /api/testcases/{category}`

**Categories**:
- `text-search`
- `image-search`
- `crowd-detector`
- `face-detector`

**Example Request**:
```bash
curl http://localhost:8000/api/testcases/text-search
```

**Response**:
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
    },
    {
      "test_case_id": "textsearch-car-driving-002",
      "title": "Car Driving",
      "category": "textsearch",
      "media_types": ["video"]
    }
  ]
}
```

### 2. Get Test Case Media Information

**Endpoint**: `GET /api/testcases/media/{test_case_id}`

**Example Request**:
```bash
curl http://localhost:8000/api/testcases/media/textsearch-person-walking-001
```

**Response**:
```json
{
  "success": true,
  "test_case_id": "textsearch-person-walking-001",
  "category": "textsearch",
  "title": "Person Walking",
  "video_url": "/api/testcases/serve/textsearch-person-walking-001/video",
  "video_data": "base64_encoded_video_data...",
  "video_filename": "textsearch-person-walking-001-video.mp4"
}
```

### 3. Serve Media File

**Endpoint**: `GET /api/testcases/serve/{test_case_id}/{media_type}`

**Media Types**: `video` or `image`

**Example Request**:
```bash
# Get video file
curl http://localhost:8000/api/testcases/serve/textsearch-person-walking-001/video

# Get image file
curl http://localhost:8000/api/testcases/serve/imagesearch-logo-detection-001/image
```

### 4. Run Test Case

**Endpoint**: `POST /api/testcases/run/{test_case_id}`

**Example Request** (Text Search):
```bash
curl -X POST http://localhost:8000/api/testcases/run/textsearch-person-walking-001 \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response**:
```json
{
  "success": true,
  "test_case_id": "textsearch-person-walking-001",
  "category": "text-search",
  "search_results": {
    "matches_found": 5,
    "matches": [
      {
        "frame": 120,
        "timestamp": 4.0,
        "similarity": 0.87
      }
    ]
  }
}
```

## User Flow

### Using Test Cases in the Dashboard

1. **Navigate to Test Cases**:
   - Open the dashboard
   - In the sidebar, find the "Test Cases" category
   - Click on one of the test case options:
     - Text Search Test Cases
     - Image Search Test Cases
     - Crowd Detector Test Cases
     - Face Detector Test Cases

2. **Select a Test Case**:
   - A dropdown menu will appear with available test cases
   - Select a test case from the dropdown
   - The system will automatically fetch and display the media preview

3. **Preview Media**:
   - View the video or image that will be used as input
   - Read the test case description
   - The media is displayed directly in the browser

4. **Run the Test**:
   - Click the "🚀 Execute" button
   - The test will run using the pre-configured parameters
   - Results are displayed in the same format as manual tests

5. **View Results**:
   - See match statistics
   - View matched frames
   - Check output files (if any)
   - Review the full JSON response

## Implementation Details

### Frontend Code Structure

```javascript
// State initialization
const [testCases, setTestCases] = useState({});
const [selectedTestCase, setSelectedTestCase] = useState({
  'text-search-test': '',
  'image-search-test': '',
  'crowd-detector-test': '',
  'face-detector-test': '',
});
const [testCaseMedia, setTestCaseMedia] = useState({});
const [loadingTestCases, setLoadingTestCases] = useState(false);

// Fetch test cases when endpoint changes
React.useEffect(() => {
  if (activeEndpoint === 'text-search-test') {
    fetchTestCasesList('text-search');
  }
  // ... other endpoints
}, [activeEndpoint]);
```

### Endpoint Configuration

```javascript
'text-search-test': {
  title: 'Text Search Test Cases',
  description: 'Pre-configured test cases demonstrating text search capabilities',
  category: 'Test Cases',
  handler: () => handleRunTestCase('text-search-test'),
  needsFiles: false,
  isTestCase: true,
  serviceType: 'text-search',
}
```

### Media Preview Rendering

The media preview supports both:
- **URL-based preview**: Uses `/api/testcases/serve/` endpoint
- **Base64 preview**: Uses embedded base64 data from API response

```javascript
// URL-based preview
<video src={`${baseUrl}${currentMedia.video_url}`} controls />

// Base64-based preview
<video src={`data:video/mp4;base64,${currentMedia.video_data}`} controls />
```

## Service Types

### 1. Text Search Test Cases
- Demonstrates text-based video search
- Shows how natural language queries find relevant content
- Examples: "person walking", "red car", "dog running"

### 2. Image Search Test Cases
- Demonstrates image-to-video matching
- Shows scale-aware image search capabilities
- Examples: logo detection, object matching, visual similarity

### 3. Crowd Detector Test Cases
- Demonstrates people counting in videos
- Shows tracking and counting capabilities
- Examples: busy streets, crowds, surveillance scenarios

### 4. Face Detector Test Cases
- Demonstrates face detection and recognition
- Shows face tracking capabilities
- Examples: face identification, person tracking

## Benefits

1. **Quick Demonstration**: Instantly show API capabilities without file preparation
2. **Consistent Testing**: Same test cases produce predictable results
3. **Reduced Bandwidth**: Media is stored server-side, no upload needed
4. **Better UX**: Users can explore features before using their own files
5. **Educational**: Pre-configured cases teach best practices

## Error Handling

The feature includes comprehensive error handling:

- Network errors when fetching test cases
- Missing test case media
- Failed test execution
- Invalid test case IDs
- Server unavailability

All errors are displayed in the standard error UI component with clear error messages.

## Future Enhancements

Potential improvements for the test cases feature:

1. **Custom Parameters**: Allow users to modify test parameters while using test cases
2. **Test Case Details**: Show expected results and performance benchmarks
3. **Comparison Mode**: Compare results across different parameter settings
4. **Save Results**: Allow users to save and compare test results
5. **Test Case Categories**: Add tags and filters for easier navigation
6. **Performance Metrics**: Show execution time and resource usage
7. **Export Results**: Download test results in various formats

## Troubleshooting

### Test Cases Not Loading

**Problem**: Dropdown shows "Loading test cases..." indefinitely

**Solution**:
- Check network connection
- Verify API base URL is correct
- Check browser console for errors
- Ensure backend server is running

### Media Preview Not Showing

**Problem**: Media preview section is empty after selecting test case

**Solution**:
- Check if backend is serving media files correctly
- Verify test case ID is valid
- Check browser console for CORS errors
- Ensure media files exist on server

### Test Execution Fails

**Problem**: Error message after clicking Execute button

**Solution**:
- Verify test case is properly selected
- Check if backend processing service is running
- Review error message for specific details
- Try a different test case to isolate the issue

## API Response Format

All test case results follow the same response format as manual API calls, ensuring consistency across the dashboard:

```json
{
  "success": true,
  "test_case_id": "...",
  "category": "...",
  "search_results": {
    "matches_found": 0,
    "total_frames": 0,
    "processing_time": 0,
    "matches": []
  },
  "output_files": []
}
```

This allows the existing result rendering components to display test case results without modification.

## Conclusion

The Test Cases feature enhances the Video Analysis API dashboard by providing an easy way to explore and demonstrate the API's capabilities without requiring users to prepare and upload their own media files. It serves both as a demonstration tool and a testing framework for the various services offered by the API.