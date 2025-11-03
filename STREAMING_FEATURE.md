# Real-Time Video Streaming Feature Documentation

## Overview

The Video Test Interface now supports **real-time streaming** for crowd detection and people counting operations. This feature allows users to see live detection results as the video is being processed, providing immediate visual feedback with frame-by-frame updates.

## Features

### 1. Real-Time Frame Display
- Live video feed showing detection results as they're processed
- Bounding boxes and tracking IDs displayed on each frame
- Smooth frame updates with base64-encoded JPEG images

### 2. Live Statistics Dashboard
- **Current Count**: Number of people detected in the current frame
- **Max at Once**: Maximum number of people detected simultaneously
- **Unique Count**: Total unique individuals tracked throughout the video
- **Frames Processed**: Number of frames analyzed so far

### 3. Progress Tracking
- Visual progress bar showing processing completion percentage
- Real-time progress updates with smooth animations
- Gradient styling (purple to green) for visual appeal

### 4. Video Metadata Display
- Total frames in the video
- Frames per second (FPS)
- Video resolution (width x height)
- Processing stride configuration

### 5. Stream Control
- Stop streaming button to cancel processing at any time
- Graceful cancellation with proper cleanup
- Error handling for network interruptions

## Usage

### Test Cases (Crowd Detector)

1. Navigate to **Crowd Detector Test Cases** endpoint
2. Select a test case that contains "video" in its ID
3. Click "Run Test Case"
4. The streaming interface will automatically appear
5. Watch real-time detection results
6. Click "Stop Streaming" to cancel if needed

**Example Test Case IDs:**
- `crowddetector-video-001`
- `crowddetector-video-mall`
- `crowddetector-video-street`

### Manual Upload (People Counting Video)

1. Navigate to **Count People in Video** endpoint
2. Select your video file
3. Configure detection parameters:
   - Confidence threshold
   - Model selection (YOLOv8, OpenVINO)
   - Tracking parameters
4. **Enable "Real-Time Streaming" checkbox**
5. Configure streaming parameters (when streaming is enabled):
   - **Frame Stride**: Process every Nth frame (default: 30)
   - **Max Frames**: Maximum frames to process (default: 100)
6. Click "Count People in Video"
7. Watch the live detection feed

## Backend Endpoints

### 1. Stream Testcase Detection
```
POST /api/testcase/<test_case_id>/stream
```

**Request Body:**
```json
{
  "detector": "yolov8n",
  "confidence": 0.2,
  "use_yolov8": true,
  "use_openvino": false,
  "device": "auto",
  "stride": 30,
  "max_frames": 100
}
```

### 2. Stream Manual Video Upload
```
POST /api/people/count/video/stream
```

**Request Body:**
```json
{
  "video": "base64_encoded_video_data",
  "confidence": 0.5,
  "use_yolov8": true,
  "use_openvino": false,
  "yolo_model_size": "n",
  "device": "auto",
  "max_disappeared": 30,
  "max_distance": 50,
  "stride": 30,
  "max_frames": 100
}
```

## SSE Stream Events

The backend sends Server-Sent Events (SSE) with the following event types:

### 1. Metadata Event
Sent first with video information:
```json
{
  "type": "metadata",
  "total_frames": 300,
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "stride": 30,
  "max_frames": 100,
  "timestamp": 1234567890
}
```

### 2. Frame Event
Sent for each processed frame:
```json
{
  "type": "frame",
  "frame_number": 30,
  "frames_processed": 1,
  "current_count": 5,
  "max_people_at_once": 5,
  "unique_count": 8,
  "detections": 5,
  "progress": 10.0,
  "frame_data": "base64_encoded_jpeg_image",
  "detection_boxes": [...],
  "tracked_objects": [...]
}
```

### 3. Complete Event
Sent when processing finishes:
```json
{
  "type": "complete",
  "unique_people_count": 12,
  "max_people_at_once": 8,
  "total_frames": 300,
  "frames_processed": 10,
  "output": "enhanced_output_video_1234567890.mp4",
  "timestamp": 1234567890,
  "detector": "Enhanced Ensemble"
}
```

### 4. Error Event
Sent if an error occurs:
```json
{
  "type": "error",
  "error": "Error message description"
}
```

## UI Components

### State Management

**New State Variables:**
- `isStreaming`: Boolean indicating if streaming is active
- `streamMetadata`: Video metadata from the first event
- `currentFrame`: Base64-encoded current frame image
- `streamProgress`: Progress percentage (0-100)
- `streamStats`: Object containing real-time statistics
- `abortControllerRef`: Reference for stream cancellation

### Streaming Display Component

The `renderStreamingDisplay()` function renders:
- Video metadata grid (total frames, FPS, resolution, stride)
- Live statistics grid (current count, max at once, unique count, frames processed)
- Progress bar with percentage
- Live frame display with detection visualization
- Stop streaming button

### Configuration Options

**People Counting Form Updates:**
- `use_streaming`: Toggle for enabling streaming mode
- `stride`: Process every Nth frame (1-60)
- `max_frames`: Maximum frames to process (10-1000)

## Technical Implementation

### Stream Reading Logic

```javascript
const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = '';

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split('\n');
  buffer = lines.pop(); // Keep incomplete line
  
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = JSON.parse(line.substring(6));
      // Process event based on type
    }
  }
}
```

### Automatic Mode Selection

For crowd detector test cases:
- If test case ID contains "video" → Use streaming endpoint
- Otherwise → Use regular endpoint

For manual uploads:
- If "Enable Real-Time Streaming" is checked → Use streaming endpoint
- Otherwise → Use regular endpoint

### Cancellation Support

Users can stop streaming at any time:
1. Click "Stop Streaming" button
2. `AbortController.abort()` is called
3. Network request is cancelled
4. UI state is cleaned up
5. User sees "Streaming cancelled by user" message

## Performance Considerations

### Frame Stride
- **Lower stride (1-10)**: More frames processed, slower but more detailed
- **Medium stride (15-30)**: Balanced performance and detail
- **Higher stride (30-60)**: Faster processing, may miss quick movements

### Max Frames
- Limits processing to prevent long wait times
- Useful for testing or previewing long videos
- Full video processing available via non-streaming endpoint

### Network Bandwidth
- Each frame is ~50-200KB (JPEG compressed)
- Typical stream: 3-10 frames per second
- Estimated bandwidth: 150KB - 2MB per second

## Error Handling

The system handles various error scenarios:

1. **Network Errors**: Display error message, stop streaming
2. **User Cancellation**: Clean stop with cancellation message
3. **Backend Errors**: Error event propagated to UI
4. **Parse Errors**: Logged to console, streaming continues
5. **File Errors**: Validation before upload starts

## Browser Compatibility

Tested and working on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

Requires:
- `ReadableStream` API support
- `AbortController` support
- ES2020+ JavaScript features

## Future Enhancements

Potential improvements:
- [ ] Frame rate control (adjustable playback speed)
- [ ] Download processed frames as they arrive
- [ ] Multiple detection algorithm comparison
- [ ] Real-time analytics graphs
- [ ] Pause/resume functionality
- [ ] Frame scrubbing/seeking
- [ ] Multi-camera support
- [ ] Export streaming session as video

## Troubleshooting

### Stream doesn't start
- Check backend is running on correct URL
- Verify video file is valid
- Check browser console for errors
- Ensure test case ID exists

### Frames not updating
- Check network tab for active SSE connection
- Verify stride/max_frames parameters
- Check backend logs for processing errors

### Progress stuck at 0%
- Backend may still be initializing
- Wait for metadata event
- Check if video file is corrupted

### High memory usage
- Large videos processed in browser
- Base64 encoding increases size
- Use lower stride for long videos
- Limit max_frames parameter

## Related Files

- `src/app/dashboard/components/ApiKeyManagement.jsx` - Main component
- `TEST_CASES_FEATURE.md` - Test cases documentation
- Backend API documentation - Server endpoints

## Support

For issues or questions:
1. Check backend logs for server-side errors
2. Open browser DevTools console for client-side errors
3. Verify network connectivity
4. Test with smaller video files first