// ===================================
// GESTURE RECOGNITION MODULE
// ===================================

class GestureController {
  constructor() {
    this.hands = null;
    this.camera = null;
    this.video = document.getElementById('gesture-video');
    this.canvas = document.getElementById('gesture-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.enableBtn = document.getElementById('enable-gesture-btn');
    this.statusDiv = document.getElementById('gesture-status');

    this.isEnabled = false;
    this.lastGesture = null;
    this.lastGestureTime = 0;
    this.gestureDebounce = 800; // ms

    // Hand position tracking for swipe detection
    this.handHistory = [];
    this.maxHistory = 10;

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.enableBtn.addEventListener('click', () => this.toggle());
  }

  async toggle() {
    if (this.isEnabled) {
      this.disable();
    } else {
      await this.enable();
    }
  }

  async enable() {
    try {
      this.enableBtn.textContent = '⏳ Initializing...';
      this.enableBtn.disabled = true;

      // Check if MediaPipe Hands is loaded
      if (typeof Hands === 'undefined') {
        throw new Error('MediaPipe Hands library not loaded');
      }

      // Initialize MediaPipe Hands
      this.hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });

      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      this.hands.onResults((results) => this.onResults(results));

      // Start camera with simpler approach
      const constraints = {
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = stream;

      // Wait for video to be ready
      await this.video.play();

      // Set canvas size
      this.canvas.width = this.video.videoWidth;
      this.canvas.height = this.video.videoHeight;

      // Start processing frames manually
      this.isEnabled = true;
      this.processFrame();

      this.enableBtn.textContent = '🛑 Disable Gesture Control';
      this.enableBtn.disabled = false;
      this.statusDiv.style.display = 'flex';

    } catch (error) {
      console.error('Gesture control error:', error);
      this.enableBtn.textContent = '🖐️ Enable Hand Gesture Control';
      this.enableBtn.disabled = false;
      alert(`Could not start gesture control: ${error.message || 'Please check camera permissions'}`);
    }
  }

  async processFrame() {
    if (!this.isEnabled) return;

    // Send current video frame to MediaPipe
    await this.hands.send({ image: this.video });

    // Continue processing at ~30fps
    requestAnimationFrame(() => this.processFrame());
  }

  disable() {
    this.isEnabled = false;

    if (this.video.srcObject) {
      this.video.srcObject.getTracks().forEach(track => track.stop());
      this.video.srcObject = null;
    }

    this.enableBtn.textContent = '🖐️ Enable Hand Gesture Control';
    this.statusDiv.style.display = 'none';
  }

  onResults(results) {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      this.handHistory = [];
      return;
    }

    const landmarks = results.multiHandLandmarks[0];

    // Track hand position for swipe detection
    const wrist = landmarks[0];
    this.handHistory.push({ x: wrist.x, y: wrist.y, time: Date.now() });

    if (this.handHistory.length > this.maxHistory) {
      this.handHistory.shift();
    }

    // Detect gestures
    this.detectHeartGesture(landmarks);
    this.detectSwipeGesture();
  }

  detectHeartGesture(landmarks) {
    // Heart gesture: both index fingers and thumbs close together
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];

    // Calculate distance between thumb and index finger
    const thumbIndexDist = this.getDistance(thumbTip, indexTip);

    // Calculate if fingers are forming a small shape (heart)
    const isHeart = thumbIndexDist < 0.1 &&
                    thumbTip.y < landmarks[0].y &&
                    indexTip.y < landmarks[0].y;

    if (isHeart && this.canTriggerGesture('heart')) {
      this.triggerGesture('heart');
    }
  }

  detectSwipeGesture() {
    if (this.handHistory.length < this.maxHistory) return;

    const first = this.handHistory[0];
    const last = this.handHistory[this.handHistory.length - 1];
    const timeDiff = last.time - first.time;

    if (timeDiff > 1000) return; // Too slow

    const deltaX = last.x - first.x;
    const deltaY = last.y - first.y;

    // Swipe left
    if (deltaX < -0.15 && Math.abs(deltaY) < 0.1 && this.canTriggerGesture('swipe-left')) {
      this.triggerGesture('swipe-left');
      this.handHistory = [];
    }
    // Swipe right
    else if (deltaX > 0.15 && Math.abs(deltaY) < 0.1 && this.canTriggerGesture('swipe-right')) {
      this.triggerGesture('swipe-right');
      this.handHistory = [];
    }
    // Swipe up
    else if (deltaY < -0.15 && Math.abs(deltaX) < 0.1 && this.canTriggerGesture('swipe-up')) {
      this.triggerGesture('swipe-up');
      this.handHistory = [];
    }
    // Swipe down
    else if (deltaY > 0.15 && Math.abs(deltaX) < 0.1 && this.canTriggerGesture('swipe-down')) {
      this.triggerGesture('swipe-down');
      this.handHistory = [];
    }
  }

  getDistance(point1, point2) {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    const dz = (point1.z || 0) - (point2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  canTriggerGesture(gesture) {
    const now = Date.now();
    if (now - this.lastGestureTime < this.gestureDebounce) {
      return false;
    }
    return true;
  }

  triggerGesture(gesture) {
    this.lastGesture = gesture;
    this.lastGestureTime = Date.now();

    // Dispatch custom event
    const event = new CustomEvent('gesture-detected', {
      detail: { gesture }
    });
    document.dispatchEvent(event);

    console.log('Gesture detected:', gesture);
  }
}

// Export for use in main app
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GestureController;
}
