# Test Cases Feature - User Flow Diagram

## Visual Flow Chart

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER OPENS DASHBOARD                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SIDEBAR NAVIGATION                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   System     │  │Video Analysis│  │Video Search  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐                            │
│  │People Counting│ │ TEST CASES ✨ │ ◄── USER CLICKS HERE      │
│  └──────────────┘  └──────────────┘                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   TEST CASES SUBMENU                             │
│  ┌────────────────────────────────────────────┐                │
│  │  📝 Text Search Test Cases                 │                │
│  ├────────────────────────────────────────────┤                │
│  │  🖼️  Image Search Test Cases               │                │
│  ├────────────────────────────────────────────┤                │
│  │  👥 Crowd Detector Test Cases              │                │
│  ├────────────────────────────────────────────┤                │
│  │  😊 Face Detector Test Cases               │                │
│  └────────────────────────────────────────────┘                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│            AUTOMATIC API CALL: fetchTestCasesList()             │
│              GET /api/testcases/{category}                      │
│                                                                  │
│  Backend Response:                                               │
│  {                                                               │
│    "testcases": [                                                │
│      {                                                           │
│        "test_case_id": "textsearch-person-walking-001",         │
│        "title": "Person Walking"                                │
│      },                                                          │
│      {...more test cases...}                                    │
│    ]                                                             │
│  }                                                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  DROPDOWN MENU POPULATED                         │
│  ┌───────────────────────────────────────────────────┐          │
│  │  Select Test Case ▼                               │          │
│  │  ┌──────────────────────────────────────────────┐ │          │
│  │  │ Choose a test case...                        │ │          │
│  │  │ Person Walking                               │ │          │
│  │  │ Car Driving                                  │ │          │
│  │  │ Dog Running                                  │ │          │
│  │  │ Crowd Crossing Street                        │ │          │
│  │  └──────────────────────────────────────────────┘ │          │
│  └───────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                     USER SELECTS TEST CASE
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         AUTOMATIC API CALL: fetchTestCaseMedia()                │
│          GET /api/testcases/media/{test_case_id}                │
│                                                                  │
│  Backend Response:                                               │
│  {                                                               │
│    "title": "Person Walking",                                   │
│    "video_url": "/api/testcases/serve/.../video",              │
│    "video_data": "base64_encoded_data...",                      │
│    "video_filename": "person-walking.mp4"                       │
│  }                                                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MEDIA PREVIEW SECTION                           │
│  ┌───────────────────────────────────────────────────┐          │
│  │  Test Case Media Preview                          │          │
│  │  ─────────────────────────────                    │          │
│  │  Person Walking                                   │          │
│  │                                                    │          │
│  │  Video Input:                                     │          │
│  │  ┌─────────────────────────────────────────────┐ │          │
│  │  │                                              │ │          │
│  │  │         🎥 VIDEO PLAYER                      │ │          │
│  │  │         [====== ▶️  =======]                 │ │          │
│  │  │                                              │ │          │
│  │  └─────────────────────────────────────────────┘ │          │
│  │                                                    │          │
│  │  [Image preview if applicable]                    │          │
│  └───────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    USER CLICKS EXECUTE BUTTON
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              API CALL: handleRunTestCase()                       │
│         POST /api/testcases/run/{test_case_id}                  │
│                                                                  │
│  ┌─────────────────────────────────────────────┐               │
│  │  🚀 Execute Test Search Test Cases          │               │
│  │                                              │               │
│  │  ┌────────────────────────────────────────┐ │               │
│  │  │    🔄 Processing...                    │ │               │
│  │  └────────────────────────────────────────┘ │               │
│  └─────────────────────────────────────────────┘               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    BACKEND PROCESSES REQUEST
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND RESPONSE                              │
│  {                                                               │
│    "success": true,                                              │
│    "test_case_id": "textsearch-person-walking-001",             │
│    "search_results": {                                           │
│      "matches_found": 5,                                         │
│      "total_frames": 300,                                        │
│      "processing_time": 2.45,                                    │
│      "matches": [                                                │
│        {                                                         │
│          "frame": 120,                                           │
│          "timestamp": 4.0,                                       │
│          "similarity": 0.87                                      │
│        },                                                        │
│        {...more matches...}                                      │
│      ]                                                           │
│    },                                                            │
│    "output_files": [...]                                         │
│  }                                                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   RESULTS DISPLAY                                │
│  ┌───────────────────────────────────────────────────┐          │
│  │  ✅ API Response                                  │          │
│  │  ─────────────────────────────                    │          │
│  │                                                    │          │
│  │  📊 Quick Stats                                   │          │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │          │
│  │  │ Matches  │ │  Frames  │ │   Time   │         │          │
│  │  │    5     │ │   300    │ │  2.45s   │         │          │
│  │  └──────────┘ └──────────┘ └──────────┘         │          │
│  │                                                    │          │
│  │  🎯 Match Details                                 │          │
│  │  ┌─────────────────────────────────────────────┐ │          │
│  │  │ Frame 120 @ 4.00s        87.0% ✅            │ │          │
│  │  │ Frame 145 @ 4.83s        82.5% ✅            │ │          │
│  │  │ Frame 167 @ 5.57s        79.3% ✅            │ │          │
│  │  └─────────────────────────────────────────────┘ │          │
│  │                                                    │          │
│  │  📁 Output Files                                  │          │
│  │  [Download links for generated files]            │          │
│  │                                                    │          │
│  │  📋 View Full Response                            │          │
│  └───────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## State Management Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        STATE VARIABLES                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  testCases = {                                                   │
│    'text-search': [...],        ◄── Populated on page load     │
│    'image-search': [...],                                       │
│    'crowd-detector': [...],                                     │
│    'face-detector': [...]                                       │
│  }                                                               │
│                                                                  │
│  selectedTestCase = {                                            │
│    'text-search-test': 'textsearch-person-walking-001',         │
│    'image-search-test': '',     ◄── Updated on dropdown change │
│    'crowd-detector-test': '',                                   │
│    'face-detector-test': ''                                     │
│  }                                                               │
│                                                                  │
│  testCaseMedia = {                                               │
│    'text-search-test': {                                        │
│      video_url: '/api/...',    ◄── Fetched after selection     │
│      video_data: 'base64...',                                   │
│      title: 'Person Walking'                                    │
│    }                                                             │
│  }                                                               │
│                                                                  │
│  loadingTestCases = false       ◄── Loading state indicator    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Interaction Flow

```
┌────────────────────────────────────────────────────────────────┐
│                   ApiKeyManagement Component                    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Sidebar (Category Selection)                           │  │
│  │                                                          │  │
│  │  onClick="setActiveEndpoint('text-search-test')"        │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                         │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  useEffect Hook                                         │  │
│  │                                                          │  │
│  │  Triggers: fetchTestCasesList('text-search')            │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                         │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  renderFormControls()                                   │  │
│  │                                                          │  │
│  │  • Renders dropdown with testCases                      │  │
│  │  • Shows loading state if loadingTestCases = true       │  │
│  │  • Displays media preview if testCaseMedia exists       │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                         │                                      │
│      User Interaction   │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  handleTestCaseSelect(serviceType, testCaseId)          │  │
│  │                                                          │  │
│  │  • Updates selectedTestCase state                       │  │
│  │  • Calls fetchTestCaseMedia()                           │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                         │                                      │
│      User clicks Run    │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  handleRunTestCase(serviceType)                         │  │
│  │                                                          │  │
│  │  • Sends POST request to backend                        │  │
│  │  • Updates results state                                │  │
│  └──────────────────────┬──────────────────────────────────┘  │
│                         │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  renderResults()                                        │  │
│  │                                                          │  │
│  │  • Displays match statistics                            │  │
│  │  • Shows output files                                   │  │
│  │  • Renders full JSON response                           │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

## API Communication Flow

```
┌──────────┐                ┌──────────┐                ┌──────────┐
│ Frontend │                │   API    │                │ Backend  │
│   UI     │                │ Gateway  │                │  Server  │
└────┬─────┘                └────┬─────┘                └────┬─────┘
     │                           │                           │
     │  1. User opens test cases │                           │
     ├──────────────────────────►│                           │
     │  GET /api/testcases/      │                           │
     │      text-search           ├──────────────────────────►│
     │                           │   Fetch test case list    │
     │                           │◄──────────────────────────┤
     │◄──────────────────────────┤   Return testcases[]      │
     │  Display dropdown         │                           │
     │                           │                           │
     │  2. User selects test case│                           │
     ├──────────────────────────►│                           │
     │  GET /api/testcases/media/│                           │
     │      {test_case_id}        ├──────────────────────────►│
     │                           │   Fetch media data        │
     │                           │◄──────────────────────────┤
     │◄──────────────────────────┤   Return video/image data │
     │  Show media preview       │                           │
     │                           │                           │
     │  3. User clicks Execute   │                           │
     ├──────────────────────────►│                           │
     │  POST /api/testcases/run/ │                           │
     │      {test_case_id}        ├──────────────────────────►│
     │                           │   Process test case       │
     │                           │   Run video analysis      │
     │                           │◄──────────────────────────┤
     │◄──────────────────────────┤   Return results          │
     │  Display results          │                           │
     │                           │                           │
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        ERROR SCENARIOS                           │
└─────────────────────────────────────────────────────────────────┘

  Network Error                    Invalid Test Case ID
       │                                    │
       ▼                                    ▼
┌──────────────┐                    ┌──────────────┐
│ fetch() fails│                    │ 404 Response │
└──────┬───────┘                    └──────┬───────┘
       │                                    │
       └──────────────┬─────────────────────┘
                      │
                      ▼
          ┌───────────────────────┐
          │  catch(err) block     │
          │  setError(err.message)│
          └───────────┬───────────┘
                      │
                      ▼
          ┌───────────────────────┐
          │  renderError()        │
          │                       │
          │  ┌─────────────────┐ │
          │  │ ❌ Error        │ │
          │  │ Message here... │ │
          │  └─────────────────┘ │
          └───────────────────────┘
```

## Summary

This test cases feature provides a seamless, user-friendly way to:

1. ✅ Explore API capabilities without file uploads
2. ✅ Preview test media before execution
3. ✅ Execute tests with pre-configured parameters
4. ✅ View results in a consistent, familiar format
5. ✅ Handle errors gracefully with clear messaging

All with minimal user interaction and maximum automation!