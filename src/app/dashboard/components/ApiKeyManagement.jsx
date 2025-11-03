import React, { useState, useRef } from 'react';

const ApiKeyManagement = () => {
  const [activeEndpoint, setActiveEndpoint] = useState('health');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  // const [baseUrl, setBaseUrl] = useState('http://79.175.177.113:17900');

  const [baseUrl, setBaseUrl] = useState('http://localhost:8000');
  const [uploadProgress, setUploadProgress] = useState(0);

  // Streaming state
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamMetadata, setStreamMetadata] = useState(null);
  const [currentFrame, setCurrentFrame] = useState(null);
  const [streamProgress, setStreamProgress] = useState(0);
  const [streamStats, setStreamStats] = useState({
    currentCount: 0,
    maxPeopleAtOnce: 0,
    uniqueCount: 0,
    framesProcessed: 0,
  });
  const abortControllerRef = useRef(null);

  // File refs
  const videoFileRef = useRef(null);
  const imageFileRef = useRef(null);
  const peopleImageFileRef = useRef(null);
  const peopleVideoFileRef = useRef(null);

  // Form states for different endpoints
  const [textSearchForm, setTextSearchForm] = useState({
    query: 'person walking',
    model_name: 'convnext_base_w',
    threshold: 0.3,
    stride: 4,
    batch_size: 8,
    use_gpu: true,
    enable_scene_detection: false,
  });

  const [imageSearchForm, setImageSearchForm] = useState({
    query: '',
    model_name: 'convnext_base_w',
    threshold: 0.5,
    stride: 15,
    batch_size: 20,
    scale_to_video: true,
    use_gpu: true,
    enable_scene_detection: false,
    save_images: true,
    num_images: 3,
  });

  const [advancedSearchForm, setAdvancedSearchForm] = useState({
    query: 'red car',
    query_type: 'text',
    model_name: 'convnext_base_w',
    threshold: 0.3,
    stride: 2,
    batch_size: 16,
    use_gpu: true,
    enable_scene_detection: true,
    enable_caching: true,
    enable_hierarchical_search: false,
    scale_to_video: true,
  });

  const [peopleCountForm, setPeopleCountForm] = useState({
    confidence: 0.5,
    use_yolov8: false,
    use_openvino: false,
    yolo_model_size: 'n',
    device: 'auto',
    max_disappeared: 30,
    max_distance: 50,
    use_streaming: true,
    stride: 30,
    max_frames: 100,
  });

  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedPeopleImage, setSelectedPeopleImage] = useState(null);
  const [selectedPeopleVideo, setSelectedPeopleVideo] = useState(null);

  // Test Cases state
  const [testCases, setTestCases] = useState({});
  const [selectedTestCase, setSelectedTestCase] = useState({
    'text-search-test': '',
    'image-search-test': '',
    'crowd-detector-test': '',
    'face-detector-test': '',
  });
  const [testCaseMedia, setTestCaseMedia] = useState({});
  const [loadingTestCases, setLoadingTestCases] = useState(false);

  // File conversion helper
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  // API call function
  const makeApiCall = async (endpoint, payload = null) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setUploadProgress(0);

    try {
      const url = `${baseUrl}/api${endpoint}`;
      const options = {
        method: payload ? 'POST' : 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      };

      console.log(payload);

      if (payload) {
        options.body = JSON.stringify(payload);
      }

      const response = await fetch(url, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  // Endpoint handlers
  const handleHealthCheck = () => makeApiCall('/health');
  const handleListModels = () => makeApiCall('/models');
  const handlePeopleHealth = () => makeApiCall('/people/health');
  const handleListDetectors = () => makeApiCall('/people/detectors');

  const handleVideoInfo = async () => {
    if (!selectedVideo) {
      setError('Please select a video file first');
      return;
    }

    try {
      const videoData = await fileToBase64(selectedVideo);
      await makeApiCall('/video/info', {
        video_data: videoData,
        video_filename: selectedVideo.name,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTextSearch = async () => {
    if (!selectedVideo) {
      setError('Please select a video file first');
      return;
    }

    try {
      const videoData = await fileToBase64(selectedVideo);
      await makeApiCall('/search/text', {
        video_data: videoData,
        video_filename: selectedVideo.name,
        query_type: 'text',
        ...textSearchForm,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleImageSearch = async () => {
    if (!selectedVideo || !selectedImage) {
      setError('Please select both video and image files first');
      return;
    }

    try {
      const videoData = await fileToBase64(selectedVideo);
      const imageData = await fileToBase64(selectedImage);

      await makeApiCall('/search/image', {
        video_data: videoData,
        video_filename: selectedVideo.name,
        image_data: imageData,
        image_filename: selectedImage.name,
        query_type: 'image',
        query: imageSearchForm.query || '',
        ...imageSearchForm,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvancedSearch = async () => {
    if (!selectedVideo) {
      setError('Please select a video file first');
      return;
    }

    if (advancedSearchForm.query_type === 'image' && !selectedImage) {
      setError('Please select an image file for image search');
      return;
    }

    try {
      const payload = {
        video_data: await fileToBase64(selectedVideo),
        video_filename: selectedVideo.name,
        ...advancedSearchForm,
      };

      if (advancedSearchForm.query_type === 'image' && selectedImage) {
        payload.image_data = await fileToBase64(selectedImage);
        payload.image_filename = selectedImage.name;
      }

      await makeApiCall('/search/advanced', payload);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePeopleCountImage = async () => {
    if (!selectedPeopleImage) {
      setError('Please select an image file first');
      return;
    }

    try {
      const imageData = await fileToBase64(selectedPeopleImage);
      await makeApiCall('/people/count/image', {
        image: imageData,
        ...peopleCountForm,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePeopleCountVideoStream = async () => {
    if (!selectedPeopleVideo) {
      setError('Please select a video file first');
      return;
    }

    setIsLoading(true);
    setIsStreaming(true);
    setError(null);
    setResults(null);
    setCurrentFrame(null);
    setStreamMetadata(null);
    setStreamProgress(0);
    setStreamStats({
      currentCount: 0,
      maxPeopleAtOnce: 0,
      uniqueCount: 0,
      framesProcessed: 0,
    });

    abortControllerRef.current = new AbortController();

    try {
      const videoData = await fileToBase64(selectedPeopleVideo);

      const response = await fetch(`${baseUrl}/api/people/count/video/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          video: videoData,
          confidence: peopleCountForm.confidence,
          use_yolov8: peopleCountForm.use_yolov8,
          use_openvino: peopleCountForm.use_openvino,
          yolo_model_size: peopleCountForm.yolo_model_size,
          device: peopleCountForm.device,
          max_disappeared: peopleCountForm.max_disappeared,
          max_distance: peopleCountForm.max_distance,
          stride: peopleCountForm.stride || 30,
          max_frames: peopleCountForm.max_frames || 100,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error('Failed to start streaming');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));

              switch (data.type) {
                case 'metadata':
                  setStreamMetadata(data);
                  setIsLoading(false);
                  break;

                case 'frame':
                  setCurrentFrame(data.frame_data);
                  setStreamProgress(data.progress || 0);
                  setStreamStats({
                    currentCount: data.current_count || 0,
                    maxPeopleAtOnce: data.max_people_at_once || 0,
                    uniqueCount: data.unique_count || 0,
                    framesProcessed: data.frames_processed || 0,
                  });
                  break;

                case 'complete':
                  setResults(data);
                  setIsStreaming(false);
                  setIsLoading(false);
                  break;

                case 'error':
                  throw new Error(data.error || 'Streaming error occurred');
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Streaming cancelled by user');
      } else {
        setError(err.message);
      }
      setIsStreaming(false);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handlePeopleCountVideo = async () => {
    if (!selectedPeopleVideo) {
      setError('Please select a video file first');
      return;
    }

    // Check if streaming is enabled
    if (peopleCountForm.use_streaming) {
      await handlePeopleCountVideoStream();
      return;
    }

    try {
      const videoData = await fileToBase64(selectedPeopleVideo);
      await makeApiCall('/people/count/video', {
        video: videoData,
        ...peopleCountForm,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  // Test Cases handlers
  const fetchTestCasesList = async (serviceType) => {
    setLoadingTestCases(true);
    try {
      const response = await fetch(`${baseUrl}/api/testcases/${serviceType}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch test cases');
      }

      setTestCases((prev) => ({
        ...prev,
        [serviceType]: data.testcases || [],
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingTestCases(false);
    }
  };

  const fetchTestCaseMedia = async (serviceType, testCaseId) => {
    try {
      const response = await fetch(
        `${baseUrl}/api/testcases/media/${testCaseId}`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch test case media');
      }

      const mediaData = {
        video_data: data.video_data,
        image_data: data.image_data,
        video_url: data.video_url,
        image_url: data.image_url,
        video_filename: data.video_filename,
        image_filename: data.image_filename,
        title: data.title,
      };

      setTestCaseMedia((prev) => ({
        ...prev,
        [serviceType]: mediaData,
      }));

      return mediaData;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const handleTestCaseSelect = async (serviceType, testCaseId) => {
    setSelectedTestCase((prev) => ({
      ...prev,
      [serviceType]: testCaseId,
    }));

    if (testCaseId) {
      await fetchTestCaseMedia(serviceType, testCaseId);
    }
  };

  // Stop streaming function
  const stopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setIsLoading(false);
  };

  // Handle streaming testcase for crowd detector
  const handleStreamTestCase = async (serviceType) => {
    const testCaseId = selectedTestCase[serviceType];
    if (!testCaseId) {
      setError('Please select a test case first');
      return;
    }

    console.log('Starting test case streaming for:', testCaseId);
    console.log('Base URL:', baseUrl);

    setIsLoading(true);
    setIsStreaming(true);
    setError(null);
    setResults(null);
    setCurrentFrame(null);
    setStreamMetadata(null);
    setStreamProgress(0);
    setStreamStats({
      currentCount: 0,
      maxPeopleAtOnce: 0,
      uniqueCount: 0,
      framesProcessed: 0,
    });

    // Create abort controller for cancellation
    abortControllerRef.current = new AbortController();

    try {
      const streamUrl = `${baseUrl}/api/testcase/${testCaseId}/stream`;
      console.log('Streaming endpoint:', streamUrl);

      const requestBody = {
        detector: 'yolov8n',
        confidence: peopleCountForm.confidence || 0.2,
        use_yolov8: peopleCountForm.use_yolov8 || true,
        use_openvino: peopleCountForm.use_openvino || false,
        device: peopleCountForm.device || 'auto',
        stride: peopleCountForm.stride || 10,
        max_frames: null,
      };
      console.log('Request body:', requestBody);

      const response = await fetch(streamUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Stream error response:', errorText);
        throw new Error(
          `Failed to start streaming: ${response.status} - ${errorText}`,
        );
      }

      console.log('Stream started successfully, reading data...');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let frameCount = 0;

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log('Stream completed, total frames received:', frameCount);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));
              console.log('Received event:', data.type, data);

              switch (data.type) {
                case 'metadata':
                  console.log('Metadata received:', data);
                  setStreamMetadata(data);
                  setIsLoading(false);
                  break;

                case 'frame':
                  frameCount++;
                  console.log(
                    `Frame ${frameCount}: progress ${data.progress}%, count: ${data.current_count}`,
                  );
                  setCurrentFrame(data.frame_data);
                  setStreamProgress(data.progress || 0);
                  setStreamStats({
                    currentCount: data.current_count || 0,
                    maxPeopleAtOnce: data.max_people_at_once || 0,
                    uniqueCount: data.unique_count || 0,
                    framesProcessed: data.frames_processed || 0,
                  });
                  break;

                case 'complete':
                  console.log('Processing complete:', data);
                  setResults(data);
                  setIsStreaming(false);
                  setIsLoading(false);
                  break;

                case 'error':
                  console.error('Stream error event:', data.error);
                  throw new Error(data.error || 'Streaming error occurred');
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError, line);
            }
          }
        }
      }
    } catch (err) {
      console.error('Stream error:', err);
      if (err.name === 'AbortError') {
        setError('Streaming cancelled by user');
      } else {
        setError(err.message);
      }
      setIsStreaming(false);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleRunTestCase = async (serviceType) => {
    const testCaseId = selectedTestCase[serviceType];
    if (!testCaseId) {
      setError('Please select a test case first');
      return;
    }

    // Check if this is a crowd detector test case and should use streaming
    if (serviceType === 'crowd-detector-test') {
      // Get current media or fetch it if not loaded
      let currentMedia = testCaseMedia[serviceType];

      // If media not loaded, try to fetch it first
      if (!currentMedia) {
        console.log('Media not loaded, fetching for test case:', testCaseId);
        try {
          currentMedia = await fetchTestCaseMedia(serviceType, testCaseId);
        } catch (err) {
          console.error('Failed to fetch media:', err);
        }
      }

      // Check if the test case has video media (only stream for videos)
      const hasVideo = currentMedia?.video_url || currentMedia?.video_data;
      const hasImage = currentMedia?.image_url || currentMedia?.image_data;

      // Also check test case ID as fallback
      const idIndicatesVideo = testCaseId.toLowerCase().includes('video');
      const idIndicatesImage = testCaseId.toLowerCase().includes('image');

      const isVideoTestCase = hasVideo || (!hasImage && idIndicatesVideo);

      if (isVideoTestCase) {
        console.log(
          'Video test case detected, using streaming endpoint:',
          testCaseId,
          { hasVideo, hasImage, idIndicatesVideo },
        );
        await handleStreamTestCase(serviceType);
        return;
      } else {
        console.log(
          'Image test case detected, using regular endpoint:',
          testCaseId,
          { hasVideo, hasImage, idIndicatesImage },
        );
        // Fall through to regular test case handling for images
      }
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(
        `${baseUrl}/api/testcases/run/${testCaseId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to run test case');
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch test cases when switching to test case endpoints
  React.useEffect(() => {
    if (activeEndpoint === 'text-search-test') {
      fetchTestCasesList('text-search');
    } else if (activeEndpoint === 'image-search-test') {
      fetchTestCasesList('image-search');
    } else if (activeEndpoint === 'crowd-detector-test') {
      fetchTestCasesList('crowd-detector');
    } else if (activeEndpoint === 'face-detector-test') {
      fetchTestCasesList('face-detector');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEndpoint]);

  // File handlers
  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedVideo(file);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handlePeopleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedPeopleImage(file);
    }
  };

  const handlePeopleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedPeopleVideo(file);
    }
  };

  // Endpoint configurations
  const endpoints = {
    health: {
      title: 'Health Check',
      description: 'Check if the API service is running',
      category: 'System',
      handler: handleHealthCheck,
      needsFiles: false,
    },
    models: {
      title: 'List Models',
      description: 'Get available CLIP models',
      category: 'System',
      handler: handleListModels,
      needsFiles: false,
    },
    'video-info': {
      title: 'Video Information',
      description: 'Extract video metadata and dimensions',
      category: 'Video Analysis',
      handler: handleVideoInfo,
      needsFiles: ['video'],
    },
    'text-search': {
      title: 'Text Search',
      description: 'Search for text descriptions in video content',
      category: 'Video Search',
      handler: handleTextSearch,
      needsFiles: ['video'],
    },
    'image-search': {
      title: 'Image Search (Scale-Aware)',
      description:
        'Search for image content in video with automatic scale matching',
      category: 'Video Search',
      handler: handleImageSearch,
      needsFiles: ['video', 'image'],
    },
    'advanced-search': {
      title: 'Advanced Search',
      description: 'Advanced search with comprehensive optimization options',
      category: 'Video Search',
      handler: handleAdvancedSearch,
      needsFiles: ['video'],
    },
    'people-health': {
      title: 'People Counting Health',
      description: 'Check people counting functionality status',
      category: 'People Counting',
      handler: handlePeopleHealth,
      needsFiles: false,
    },
    'people-detectors': {
      title: 'List People Detectors',
      description: 'Get available people detection models',
      category: 'People Counting',
      handler: handleListDetectors,
      needsFiles: false,
    },
    'people-image': {
      title: 'Count People in Image',
      description: 'Count people in a single image',
      category: 'People Counting',
      handler: handlePeopleCountImage,
      needsFiles: ['people-image'],
    },
    'people-video': {
      title: 'Count People in Video',
      description: 'Count unique people throughout a video with tracking',
      category: 'People Counting',
      handler: handlePeopleCountVideo,
      needsFiles: ['people-video'],
    },
    'text-search-test': {
      title: 'Text Search Test Cases',
      description:
        'Pre-configured test cases demonstrating text search capabilities',
      category: 'Test Cases',
      handler: () => handleRunTestCase('text-search-test'),
      needsFiles: false,
      isTestCase: true,
      serviceType: 'text-search',
    },
    'image-search-test': {
      title: 'Image Search Test Cases',
      description:
        'Pre-configured test cases demonstrating image search capabilities',
      category: 'Test Cases',
      handler: () => handleRunTestCase('image-search-test'),
      needsFiles: false,
      isTestCase: true,
      serviceType: 'image-search',
    },
    'crowd-detector-test': {
      title: 'Crowd Detector Test Cases',
      description: 'Pre-configured test cases demonstrating crowd detection',
      category: 'Test Cases',
      handler: () => handleRunTestCase('crowd-detector-test'),
      needsFiles: false,
      isTestCase: true,
      serviceType: 'crowd-detector',
    },
    'face-detector-test': {
      title: 'Face Detector Test Cases',
      description: 'Pre-configured test cases demonstrating face detection',
      category: 'Test Cases',
      handler: () => handleRunTestCase('face-detector-test'),
      needsFiles: false,
      isTestCase: true,
      serviceType: 'face-detector',
    },
  };

  const categories = [
    'System',
    'Video Analysis',
    'Video Search',
    'People Counting',
    'Test Cases',
  ];

  const renderFileUpload = (type, ref, handler, selectedFile, accept) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-[#FEF200] mb-2">
        {type.charAt(0).toUpperCase() + type.slice(1)} File
      </label>
      <div className="flex items-center gap-3">
        <input
          type="file"
          ref={ref}
          onChange={handler}
          accept={accept}
          className="hidden"
        />
        <button
          onClick={() => ref.current?.click()}
          className="px-4 py-2 bg-[#438732] text-white rounded-lg hover:bg-[#438732]/80 transition-colors"
        >
          Choose {type}
        </button>
        {selectedFile && (
          <span className="text-sm text-[#808080]">
            {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}{' '}
            MB)
          </span>
        )}
      </div>
    </div>
  );

  const renderFormControls = () => {
    switch (activeEndpoint) {
      case 'text-search':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#FEF200] mb-2">
                Search Query
              </label>
              <input
                type="text"
                value={textSearchForm.query}
                onChange={(e) =>
                  setTextSearchForm({
                    ...textSearchForm,
                    query: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                placeholder="e.g., person walking, red car, dog running"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Model
                </label>
                <select
                  value={textSearchForm.model_name}
                  onChange={(e) =>
                    setTextSearchForm({
                      ...textSearchForm,
                      model_name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                >
                  <option value="convnext_base_w">ConvNext Base W</option>
                  <option value="convnext_base">ConvNext Base</option>
                  <option value="openai/clip-vit-base-patch32">
                    CLIP ViT Base
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Threshold ({textSearchForm.threshold})
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.1"
                  value={textSearchForm.threshold}
                  onChange={(e) =>
                    setTextSearchForm({
                      ...textSearchForm,
                      threshold: parseFloat(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Stride
                </label>
                <input
                  type="number"
                  value={textSearchForm.stride}
                  onChange={(e) =>
                    setTextSearchForm({
                      ...textSearchForm,
                      stride: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                  min="1"
                  max="10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Batch Size
                </label>
                <input
                  type="number"
                  value={textSearchForm.batch_size}
                  onChange={(e) =>
                    setTextSearchForm({
                      ...textSearchForm,
                      batch_size: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                  min="1"
                  max="32"
                />
              </div>
              <div className="flex items-center space-x-4 pt-6">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={textSearchForm.use_gpu}
                    onChange={(e) =>
                      setTextSearchForm({
                        ...textSearchForm,
                        use_gpu: e.target.checked,
                      })
                    }
                    className="rounded"
                  />
                  <span className="text-sm text-white">Use GPU</span>
                </label>
              </div>
            </div>
          </div>
        );

      case 'image-search':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#FEF200] mb-2">
                Search Query (Optional)
              </label>
              <input
                type="text"
                value={imageSearchForm.query}
                onChange={(e) =>
                  setImageSearchForm({
                    ...imageSearchForm,
                    query: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                placeholder="e.g., person, car, building (optional text description)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Model
                </label>
                <select
                  value={imageSearchForm.model_name}
                  onChange={(e) =>
                    setImageSearchForm({
                      ...imageSearchForm,
                      model_name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                >
                  <option value="convnext_base_w">ConvNext Base W</option>
                  <option value="convnext_base">ConvNext Base</option>
                  <option value="openai/clip-vit-base-patch32">
                    CLIP ViT Base
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Threshold ({imageSearchForm.threshold})
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.1"
                  value={imageSearchForm.threshold}
                  onChange={(e) =>
                    setImageSearchForm({
                      ...imageSearchForm,
                      threshold: parseFloat(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={imageSearchForm.scale_to_video}
                  onChange={(e) =>
                    setImageSearchForm({
                      ...imageSearchForm,
                      scale_to_video: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Scale to Video</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={imageSearchForm.use_gpu}
                  onChange={(e) =>
                    setImageSearchForm({
                      ...imageSearchForm,
                      use_gpu: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Use GPU</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={imageSearchForm.save_images}
                  onChange={(e) =>
                    setImageSearchForm({
                      ...imageSearchForm,
                      save_images: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Save Images</span>
              </label>
            </div>
          </div>
        );

      case 'advanced-search':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Query Type
                </label>
                <select
                  value={advancedSearchForm.query_type}
                  onChange={(e) =>
                    setAdvancedSearchForm({
                      ...advancedSearchForm,
                      query_type: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                >
                  <option value="text">Text Query</option>
                  <option value="image">Image Query</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Query
                </label>
                <input
                  type="text"
                  value={advancedSearchForm.query}
                  onChange={(e) =>
                    setAdvancedSearchForm({
                      ...advancedSearchForm,
                      query: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                  placeholder="Search query"
                />
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={advancedSearchForm.enable_scene_detection}
                  onChange={(e) =>
                    setAdvancedSearchForm({
                      ...advancedSearchForm,
                      enable_scene_detection: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Scene Detection</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={advancedSearchForm.enable_caching}
                  onChange={(e) =>
                    setAdvancedSearchForm({
                      ...advancedSearchForm,
                      enable_caching: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Enable Caching</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={advancedSearchForm.enable_hierarchical_search}
                  onChange={(e) =>
                    setAdvancedSearchForm({
                      ...advancedSearchForm,
                      enable_hierarchical_search: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Hierarchical Search</span>
              </label>
            </div>
          </div>
        );

      case 'people-image':
      case 'people-video':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Confidence ({peopleCountForm.confidence})
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.1"
                  value={peopleCountForm.confidence}
                  onChange={(e) =>
                    setPeopleCountForm({
                      ...peopleCountForm,
                      confidence: parseFloat(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  YOLO Model Size
                </label>
                <select
                  value={peopleCountForm.yolo_model_size}
                  onChange={(e) =>
                    setPeopleCountForm({
                      ...peopleCountForm,
                      yolo_model_size: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                >
                  <option value="n">Nano (fastest)</option>
                  <option value="s">Small</option>
                  <option value="m">Medium</option>
                  <option value="l">Large</option>
                  <option value="x">Extra Large (best accuracy)</option>
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={peopleCountForm.use_yolov8}
                  onChange={(e) =>
                    setPeopleCountForm({
                      ...peopleCountForm,
                      use_yolov8: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Use YOLOv8</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={peopleCountForm.use_openvino}
                  onChange={(e) =>
                    setPeopleCountForm({
                      ...peopleCountForm,
                      use_openvino: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span className="text-sm text-white">Use OpenVINO</span>
              </label>
            </div>
            {activeEndpoint === 'people-video' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#FEF200] mb-2">
                    Max Disappeared Frames
                  </label>
                  <input
                    type="number"
                    value={peopleCountForm.max_disappeared}
                    onChange={(e) =>
                      setPeopleCountForm({
                        ...peopleCountForm,
                        max_disappeared: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                    min="1"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#FEF200] mb-2">
                    Max Distance
                  </label>
                  <input
                    type="number"
                    value={peopleCountForm.max_distance}
                    onChange={(e) =>
                      setPeopleCountForm({
                        ...peopleCountForm,
                        max_distance: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                    min="1"
                    max="200"
                  />
                </div>
              </div>
            )}
            {activeEndpoint === 'people-video' && (
              <div className="space-y-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={peopleCountForm.use_streaming}
                    onChange={(e) =>
                      setPeopleCountForm({
                        ...peopleCountForm,
                        use_streaming: e.target.checked,
                      })
                    }
                    className="rounded"
                  />
                  <span className="text-sm text-white font-medium">
                    🎥 Enable Real-Time Streaming
                  </span>
                </label>
                {peopleCountForm.use_streaming && (
                  <div className="grid grid-cols-2 gap-4 pl-6">
                    <div>
                      <label className="block text-sm font-medium text-[#FEF200] mb-2">
                        Frame Stride
                      </label>
                      <input
                        type="number"
                        value={peopleCountForm.stride}
                        onChange={(e) =>
                          setPeopleCountForm({
                            ...peopleCountForm,
                            stride: parseInt(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                        min="1"
                        max="60"
                      />
                      <span className="text-xs text-[#808080]">
                        Process every Nth frame
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#FEF200] mb-2">
                        Max Frames
                      </label>
                      <input
                        type="number"
                        value={peopleCountForm.max_frames}
                        onChange={(e) =>
                          setPeopleCountForm({
                            ...peopleCountForm,
                            max_frames: parseInt(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                        min="10"
                        max="1000"
                      />
                      <span className="text-xs text-[#808080]">
                        Maximum frames to process
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      default:
        // Test Cases rendering
        if (endpoints[activeEndpoint]?.isTestCase) {
          const serviceType = activeEndpoint;
          const testCaseList =
            testCases[endpoints[activeEndpoint].serviceType] || [];
          const currentMedia = testCaseMedia[serviceType];

          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#FEF200] mb-2">
                  Select Test Case
                </label>
                {loadingTestCases ? (
                  <div className="text-[#808080] text-sm">
                    Loading test cases...
                  </div>
                ) : (
                  <select
                    value={selectedTestCase[serviceType]}
                    onChange={(e) =>
                      handleTestCaseSelect(serviceType, e.target.value)
                    }
                    className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                  >
                    <option value="">Choose a test case...</option>
                    {testCaseList.map((testCase) => (
                      <option
                        key={testCase.test_case_id}
                        value={testCase.test_case_id}
                      >
                        {testCase.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {currentMedia && selectedTestCase[serviceType] && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-[#FEF200] mb-3">
                    Test Case Media Preview
                  </h4>
                  {currentMedia.title && (
                    <p className="text-[#808080] text-sm mb-3">
                      {currentMedia.title}
                    </p>
                  )}

                  {/* Video Preview */}
                  {currentMedia.video_url && (
                    <div className="mb-3">
                      <label className="block text-sm text-[#438732] mb-2">
                        Video Input:
                      </label>
                      <video
                        controls
                        className="w-full max-h-80 rounded-lg border border-[#808080]/30 bg-[#000000]/50"
                        src={`${baseUrl}${currentMedia.video_url}`}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}

                  {/* Image Preview */}
                  {currentMedia.image_url && (
                    <div className="mb-3">
                      <label className="block text-sm text-[#438732] mb-2">
                        Image Input:
                      </label>
                      <img
                        src={`${baseUrl}${currentMedia.image_url}`}
                        alt="Test case input"
                        className="max-w-full max-h-80 rounded-lg border border-[#808080]/30 object-contain bg-[#000000]/50"
                      />
                    </div>
                  )}

                  {currentMedia.video_data && (
                    <div className="mb-3">
                      <label className="block text-sm text-[#438732] mb-2">
                        Video Input: {currentMedia.video_filename}
                      </label>
                      <video
                        controls
                        className="w-full max-h-80 rounded-lg border border-[#808080]/30 bg-[#000000]/50"
                        src={`data:video/mp4;base64,${currentMedia.video_data}`}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}

                  {currentMedia.image_data && (
                    <div className="mb-3">
                      <label className="block text-sm text-[#438732] mb-2">
                        Image Input: {currentMedia.image_filename}
                      </label>
                      <img
                        src={`data:image/jpeg;base64,${currentMedia.image_data}`}
                        alt="Test case input"
                        className="max-w-full max-h-80 rounded-lg border border-[#808080]/30 object-contain bg-[#000000]/50"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Streaming Parameters for Crowd Detector Video Test Cases */}
              {serviceType === 'crowd-detector-test' &&
                currentMedia &&
                (currentMedia.video_url || currentMedia.video_data) && (
                  <div className="mt-4 p-4 bg-[#782391]/10 border border-[#782391]/20 rounded-lg">
                    <h4 className="text-sm font-medium text-[#782391] mb-3">
                      🎥 Streaming Parameters
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#FEF200] mb-2">
                          Frame Stride
                        </label>
                        <input
                          type="number"
                          value={peopleCountForm.stride}
                          onChange={(e) =>
                            setPeopleCountForm({
                              ...peopleCountForm,
                              stride: parseInt(e.target.value) || 10,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
                          min="1"
                          max="60"
                        />
                        <span className="text-xs text-[#808080]">
                          Process every Nth frame (lower = smoother, default:
                          10)
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#FEF200] mb-2">
                          Confidence Threshold
                        </label>
                        <input
                          type="range"
                          min="0.1"
                          max="0.9"
                          step="0.05"
                          value={peopleCountForm.confidence}
                          onChange={(e) =>
                            setPeopleCountForm({
                              ...peopleCountForm,
                              confidence: parseFloat(e.target.value),
                            })
                          }
                          className="w-full"
                        />
                        <span className="text-xs text-[#808080]">
                          Detection confidence: {peopleCountForm.confidence}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-[#438732]">
                      ℹ️ Video will be processed with all frames for complete
                      coverage
                    </div>
                  </div>
                )}
            </div>
          );
        }
        return null;
    }
  };

  // Render streaming display for real-time video detection
  const renderStreamingDisplay = () => {
    if (!isStreaming && !streamMetadata && !currentFrame) return null;

    return (
      <div className="mt-8 p-6 bg-[#782391]/10 border border-[#782391]/20 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#782391]">
            🎥 Real-Time Video Detection
          </h3>
          {isStreaming && (
            <div className="flex items-center gap-2 px-3 py-1 bg-red-600/20 border border-red-600/40 rounded-lg">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
              <span className="text-red-600 text-sm font-medium">LIVE</span>
            </div>
          )}
        </div>

        {/* Loading state */}
        {isStreaming && !streamMetadata && !currentFrame && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#782391]"></div>
            <p className="text-[#782391] font-medium">Initializing stream...</p>
            <p className="text-[#808080] text-sm">
              Waiting for video data from server
            </p>
          </div>
        )}

        {/* Stream Metadata */}
        {streamMetadata && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-[#01658F]/10 border border-[#01658F]/20 rounded-lg p-3">
              <div className="text-[#01658F] text-sm font-medium">
                Total Frames
              </div>
              <div className="text-white text-xl font-bold">
                {streamMetadata.total_frames}
              </div>
            </div>
            <div className="bg-[#438732]/10 border border-[#438732]/20 rounded-lg p-3">
              <div className="text-[#438732] text-sm font-medium">FPS</div>
              <div className="text-white text-xl font-bold">
                {streamMetadata.fps}
              </div>
            </div>
            <div className="bg-[#FEF200]/10 border border-[#FEF200]/20 rounded-lg p-3">
              <div className="text-[#FEF200] text-sm font-medium">
                Resolution
              </div>
              <div className="text-white text-xl font-bold">
                {streamMetadata.width}x{streamMetadata.height}
              </div>
            </div>
            <div className="bg-[#808080]/10 border border-[#808080]/20 rounded-lg p-3">
              <div className="text-[#808080] text-sm font-medium">Stride</div>
              <div className="text-white text-xl font-bold">
                {streamMetadata.stride}
              </div>
            </div>
          </div>
        )}

        {/* Live Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#438732]/10 border border-[#438732]/20 rounded-lg p-3">
            <div className="text-[#438732] text-sm font-medium">
              Current Count
            </div>
            <div className="text-white text-2xl font-bold">
              {streamStats.currentCount}
            </div>
          </div>
          <div className="bg-[#01658F]/10 border border-[#01658F]/20 rounded-lg p-3">
            <div className="text-[#01658F] text-sm font-medium">
              Max at Once
            </div>
            <div className="text-white text-2xl font-bold">
              {streamStats.maxPeopleAtOnce}
            </div>
          </div>
          <div className="bg-[#782391]/10 border border-[#782391]/20 rounded-lg p-3">
            <div className="text-[#782391] text-sm font-medium">
              Unique People
            </div>
            <div className="text-white text-2xl font-bold">
              {streamStats.uniqueCount}
            </div>
          </div>
          <div className="bg-[#FEF200]/10 border border-[#FEF200]/20 rounded-lg p-3">
            <div className="text-[#FEF200] text-sm font-medium">
              Frames Processed
            </div>
            <div className="text-white text-2xl font-bold">
              {streamStats.framesProcessed}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#FEF200] text-sm font-medium">
              Processing Progress
            </span>
            <span className="text-white text-sm font-bold">
              {streamProgress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-[#000000]/30 rounded-full h-4 border border-[#808080]/20">
            <div
              className="bg-gradient-to-r from-[#782391] to-[#438732] h-full rounded-full transition-all duration-300 flex items-center justify-center"
              style={{ width: `${streamProgress}%` }}
            >
              {streamProgress > 10 && (
                <span className="text-white text-xs font-bold">
                  {streamProgress.toFixed(0)}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Current Frame Display */}
        {currentFrame && (
          <div className="mb-6">
            <h4 className="text-md font-semibold text-[#FEF200] mb-3">
              📹 Live Detection Feed
            </h4>
            <div className="bg-[#000000]/30 rounded-lg p-4 border border-[#808080]/20">
              <img
                src={`data:image/jpeg;base64,${currentFrame}`}
                alt="Detection Frame"
                className="w-full rounded-lg border border-[#438732]/30"
              />
              <div className="mt-3 text-center">
                <span className="inline-block px-4 py-2 bg-[#438732]/20 text-[#438732] rounded-lg text-sm font-medium">
                  🎯 Detecting {streamStats.currentCount}{' '}
                  {streamStats.currentCount === 1 ? 'person' : 'people'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Stop Streaming Button */}
        {isStreaming && (
          <div className="flex justify-center">
            <button
              onClick={stopStreaming}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <span>⏹</span>
              Stop Streaming
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderResults = () => {
    if (!results) return null;

    return (
      <div className="mt-8 p-6 bg-[#438732]/10 border border-[#438732]/20 rounded-xl">
        <h3 className="text-lg font-bold text-[#438732] mb-4">API Response</h3>
        <div className="space-y-4">
          {/* Quick Stats */}
          {results.search_results && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-[#01658F]/10 border border-[#01658F]/20 rounded-lg p-3">
                <div className="text-[#01658F] text-sm font-medium">
                  Matches Found
                </div>
                <div className="text-white text-xl font-bold">
                  {results.search_results.matches_found}
                </div>
              </div>
              <div className="bg-[#782391]/10 border border-[#782391]/20 rounded-lg p-3">
                <div className="text-[#782391] text-sm font-medium">
                  Frames Processed
                </div>
                <div className="text-white text-xl font-bold">
                  {results.search_results.total_frames_processed}
                </div>
              </div>
              <div className="bg-[#FEF200]/10 border border-[#FEF200]/20 rounded-lg p-3">
                <div className="text-[#FEF200] text-sm font-medium">
                  Search Time
                </div>
                <div className="text-white text-xl font-bold">
                  {results.search_results.search_time?.toFixed(2)}s
                </div>
              </div>
              <div className="bg-[#808080]/10 border border-[#808080]/20 rounded-lg p-3">
                <div className="text-[#808080] text-sm font-medium">
                  Threshold
                </div>
                <div className="text-white text-xl font-bold">
                  {results.search_results.threshold_used}
                </div>
              </div>
            </div>
          )}

          {/* People Counting Results */}
          {results.result &&
            (results.result.people_count !== undefined ||
              results.result.unique_people_count !== undefined) && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {results.result.people_count !== undefined && (
                  <div className="bg-[#438732]/10 border border-[#438732]/20 rounded-lg p-3">
                    <div className="text-[#438732] text-sm font-medium">
                      People Count
                    </div>
                    <div className="text-white text-xl font-bold">
                      {results.result.people_count}
                    </div>
                  </div>
                )}
                {results.result.unique_people_count !== undefined && (
                  <div className="bg-[#438732]/10 border border-[#438732]/20 rounded-lg p-3">
                    <div className="text-[#438732] text-sm font-medium">
                      Unique People
                    </div>
                    <div className="text-white text-xl font-bold">
                      {results.result.unique_people_count}
                    </div>
                  </div>
                )}
                {results.result.max_people_at_once !== undefined && (
                  <div className="bg-[#01658F]/10 border border-[#01658F]/20 rounded-lg p-3">
                    <div className="text-[#01658F] text-sm font-medium">
                      Max at Once
                    </div>
                    <div className="text-white text-xl font-bold">
                      {results.result.max_people_at_once}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Matches */}
          {results.search_results?.matches &&
            results.search_results.matches.length > 0 && (
              <div>
                <h4 className="text-md font-semibold text-[#FEF200] mb-3">
                  Match Details
                </h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {results.search_results.matches.map((match, index) => (
                    <div
                      key={index}
                      className="bg-[#000000]/30 rounded-lg p-3 border border-[#808080]/20"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-white font-medium">
                            Frame {match.frame}
                          </span>
                          <span className="text-[#808080] ml-2">
                            @ {match.timestamp?.toFixed(2)}s
                          </span>
                        </div>
                        <div className="text-[#438732] font-bold">
                          {(match.similarity * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Output Files */}
          {results.output_files && results.output_files.length > 0 && (
            <div className="mb-6">
              <h4 className="text-md font-semibold text-[#FEF200] mb-3">
                📁 Output Files
              </h4>
              <div className="space-y-4">
                {results.output_files.map((file, index) => {
                  // Infer file type from extension if not provided
                  const inferredType =
                    file.type ||
                    (() => {
                      const ext = file.filename
                        ?.split('.')
                        .pop()
                        ?.toLowerCase();
                      if (
                        ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(
                          ext,
                        )
                      ) {
                        return 'image';
                      } else if (
                        ['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(ext)
                      ) {
                        return 'video';
                      }
                      return 'unknown';
                    })();

                  return (
                    <div
                      key={index}
                      className="bg-[#000000]/30 rounded-lg p-4 border border-[#808080]/20"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">
                              {inferredType === 'image'
                                ? '🖼️'
                                : inferredType === 'video'
                                  ? '🎥'
                                  : '📄'}
                            </span>
                            <span className="text-white font-medium">
                              {file.filename}
                            </span>
                            <span className="px-2 py-1 bg-[#438732]/20 text-[#438732] rounded text-xs font-medium">
                              {inferredType.toUpperCase()}
                            </span>
                          </div>
                          {file.size_mb && (
                            <div className="text-[#808080] text-sm">
                              Size: {file.size_mb} MB
                            </div>
                          )}
                          {file.note && (
                            <div className="text-[#FEF200] text-sm mt-1">
                              📌 {file.note}
                            </div>
                          )}
                        </div>
                        {file.data && inferredType === 'image' && (
                          <button
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = `data:image/${file.filename.split('.').pop()};base64,${file.data}`;
                              link.download = file.filename;
                              link.click();
                            }}
                            className="px-3 py-1 bg-[#01658F]/20 text-[#01658F] rounded-lg hover:bg-[#01658F]/30 transition-colors text-sm font-medium"
                          >
                            💾 Download
                          </button>
                        )}
                      </div>

                      {/* Display image if available */}
                      {file.data && inferredType === 'image' && (
                        <div className="mt-3">
                          <img
                            src={`data:image/${file.filename.split('.').pop()};base64,${file.data}`}
                            alt={file.filename}
                            className="max-w-full max-h-80 rounded-lg border border-[#808080]/30 object-contain bg-[#000000]/50"
                          />
                        </div>
                      )}

                      {/* Video metadata display */}
                      {inferredType === 'video' && (
                        <div className="mt-3 p-3 bg-[#782391]/10 border border-[#782391]/20 rounded-lg">
                          <div className="text-[#782391] text-sm font-medium mb-2">
                            📹 Video File Information
                          </div>
                          <div className="text-[#808080] text-sm">
                            This video file is available on the server but too
                            large to include in the API response.
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full JSON Response */}
          <details className="mt-4">
            <summary className="text-[#FEF200] cursor-pointer font-medium">
              View Full Response
            </summary>
            <pre className="mt-2 p-4 bg-[#000000]/50 rounded-lg text-xs text-[#808080] overflow-auto max-h-80">
              {JSON.stringify(results, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    );
  };

  const renderError = () => {
    if (!error) return null;

    return (
      <div className="mt-8 p-6 bg-red-500/10 border border-red-500/20 rounded-xl">
        <h3 className="text-lg font-bold text-red-400 mb-2">Error</h3>
        <p className="text-red-300">{error}</p>
      </div>
    );
  };

  return (
    <div className="p-8 min-h-screen bg-[#000000]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#FEF200] mb-4">
            🎬 Video Search API Playground
          </h1>
          <p className="text-[#808080] text-lg mb-6">
            Comprehensive demo for Video Search and People Counting APIs with
            CLIP models and CrowdAI functionality
          </p>

          {/* Base URL Configuration */}
          <div className="bg-[#808080]/10 border border-[#808080]/20 rounded-xl p-4 mb-6">
            <label className="block text-sm font-medium text-[#FEF200] mb-2">
              API Base URL
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full px-3 py-2 bg-[#000000] border border-[#808080]/30 rounded-lg text-white"
              placeholder="http://localhost:8000"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Endpoint Categories */}
          <div className="lg:col-span-1">
            <div className="bg-[#808080]/10 border border-[#808080]/20 rounded-xl p-6 sticky top-8">
              <h2 className="text-xl font-bold text-[#FEF200] mb-4">
                API Endpoints
              </h2>

              {categories.map((category) => (
                <div key={category} className="mb-6">
                  <h3 className="text-sm font-semibold text-[#438732] mb-3 uppercase tracking-wide">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(endpoints)
                      .filter(([, config]) => config.category === category)
                      .map(([id, config]) => (
                        <button
                          key={id}
                          onClick={() => setActiveEndpoint(id)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            activeEndpoint === id
                              ? 'bg-[#FEF200]/20 text-[#FEF200] border border-[#FEF200]/30'
                              : 'text-[#808080] hover:text-white hover:bg-[#808080]/10'
                          }`}
                        >
                          <div className="font-medium text-sm">
                            {config.title}
                          </div>
                          <div className="text-xs opacity-70">
                            {config.description}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-[#808080]/10 border border-[#808080]/20 rounded-xl p-8">
              {/* Current Endpoint Header */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-[#FEF200] mb-2">
                  {endpoints[activeEndpoint]?.title}
                </h2>
                <p className="text-[#808080] mb-4">
                  {endpoints[activeEndpoint]?.description}
                </p>
                <div className="inline-block px-3 py-1 bg-[#438732]/20 text-[#438732] rounded-full text-sm font-medium">
                  {endpoints[activeEndpoint]?.category}
                </div>
              </div>

              {/* File Uploads */}
              {endpoints[activeEndpoint]?.needsFiles && (
                <div className="mb-8 p-6 bg-[#000000]/30 rounded-xl border border-[#808080]/20">
                  <h3 className="text-lg font-semibold text-[#FEF200] mb-4">
                    📁 File Upload
                  </h3>

                  {endpoints[activeEndpoint].needsFiles.includes('video') &&
                    renderFileUpload(
                      'video',
                      videoFileRef,
                      handleVideoSelect,
                      selectedVideo,
                      'video/*',
                    )}

                  {endpoints[activeEndpoint].needsFiles.includes('image') &&
                    renderFileUpload(
                      'image',
                      imageFileRef,
                      handleImageSelect,
                      selectedImage,
                      'image/*',
                    )}

                  {endpoints[activeEndpoint].needsFiles.includes(
                    'people-image',
                  ) &&
                    renderFileUpload(
                      'image',
                      peopleImageFileRef,
                      handlePeopleImageSelect,
                      selectedPeopleImage,
                      'image/*',
                    )}

                  {endpoints[activeEndpoint].needsFiles.includes(
                    'people-video',
                  ) &&
                    renderFileUpload(
                      'video',
                      peopleVideoFileRef,
                      handlePeopleVideoSelect,
                      selectedPeopleVideo,
                      'video/*',
                    )}
                </div>
              )}

              {/* Form Controls */}
              {renderFormControls() && (
                <div className="mb-8 p-6 bg-[#000000]/30 rounded-xl border border-[#808080]/20">
                  <h3 className="text-lg font-semibold text-[#FEF200] mb-4">
                    ⚙️ Parameters
                  </h3>
                  {renderFormControls()}
                </div>
              )}

              {/* Execute Button */}
              <div className="mb-8">
                <button
                  onClick={endpoints[activeEndpoint]?.handler}
                  disabled={isLoading}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
                    isLoading
                      ? 'bg-[#808080]/20 text-[#808080] cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#438732] to-[#438732]/80 text-white hover:from-[#438732]/90 hover:to-[#438732]/70 shadow-lg shadow-[#438732]/20'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    `🚀 Execute ${endpoints[activeEndpoint]?.title}`
                  )}
                </button>
              </div>

              {/* Progress Bar */}
              {isLoading && uploadProgress > 0 && (
                <div className="mb-8">
                  <div className="w-full bg-[#808080]/20 rounded-full h-2">
                    <div
                      className="bg-[#438732] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-[#808080] mt-2">
                    Uploading... {uploadProgress.toFixed(1)}%
                  </p>
                </div>
              )}

              {/* Streaming Display */}
              {renderStreamingDisplay()}

              {/* Results */}
              {renderResults()}

              {/* Error */}
              {renderError()}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-[#808080] text-sm">
          <p>
            ⚡ سیستم شاهین نسخه 2.1.0 - پیشرفته با مدل‌های هوش مصنوعی و شمارش
            افراد
          </p>
          <p className="mt-2">
            پشتیبانی از جستجوی متنی، تطبیق تصویر با مقیاس هوشمند و تشخیص افراد
            با هوش مصنوعی
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyManagement;
