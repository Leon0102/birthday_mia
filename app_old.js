// ===================================
// BIRTHDAY WEBSITE - JAVASCRIPT
// ===================================

// === CONFIGURATION ===
const CONFIG = {
  journeyDuration: 5000, // 5 seconds journey animation
  particleCount: 50,
  galleryImages: [
    { src: 'assets/images/photo1.jpg', caption: 'Beautiful Moment 💕' },
    { src: 'assets/images/photo2.jpg', caption: 'Together Forever 🌟' },
    { src: 'assets/images/photo3.jpg', caption: 'Sweet Memories 🎈' },
    { src: 'assets/images/photo4.jpg', caption: 'Happiness Shared 💖' },
    { src: 'assets/images/photo5.jpg', caption: 'Love & Joy 🌹' },
    { src: 'assets/images/photo6.jpg', caption: 'Forever & Always ✨' },
  ]
};

// === STATE ===
let cameraStream = null;
let showFrame = true;
let capturedPhotos = [];
let currentLightboxIndex = 0;

// === JOURNEY ANIMATION ===
class JourneyIntro {
  constructor() {
    this.intro = document.getElementById('journey-intro');
    this.mainContent = document.getElementById('main-content');
    this.loadingProgress = document.getElementById('loading-progress');
    this.particlesContainer = document.getElementById('particles-container');
  }

  init() {
    this.createParticles();
    this.animateLoading();
    this.startJourney();
  }

  createParticles() {
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.animationDelay = `${Math.random() * 10}s`;
      particle.style.animationDuration = `${5 + Math.random() * 10}s`;
      this.particlesContainer.appendChild(particle);
    }
  }

  animateLoading() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }
      this.loadingProgress.style.width = `${progress}%`;
    }, 200);
  }

  startJourney() {
    setTimeout(() => {
      this.endJourney();
    }, CONFIG.journeyDuration);
  }

  endJourney() {
    this.intro.style.transition = 'opacity 1s ease-out';
    this.intro.style.opacity = '0';

    setTimeout(() => {
      this.intro.style.display = 'none';
      this.mainContent.classList.add('active');
      this.initMainContent();
    }, 1000);
  }

  initMainContent() {
    createHeartsBackground();
    gallery.init();
    gestureController = new GestureController();
    setupGestureListeners();
  }
}

// === DECORATIVE HEARTS ===
function createHeartsBackground() {
  const heartsContainer = document.getElementById('hearts-bg');
  const hearts = ['💕', '💖', '💗', '💝', '❤️', '💘'];

  for (let i = 0; i < 20; i++) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.top = `${Math.random() * 100}%`;
    heart.style.animationDelay = `${Math.random() * 6}s`;
    heart.style.animationDuration = `${4 + Math.random() * 4}s`;
    heartsContainer.appendChild(heart);
  }
}

// === GALLERY ===
class Gallery {
  constructor() {
    this.grid = document.getElementById('gallery-grid');
    this.lightbox = document.getElementById('lightbox');
    this.lightboxImg = document.getElementById('lightbox-img');
    this.lightboxClose = document.getElementById('lightbox-close');
    this.lightboxPrev = document.getElementById('lightbox-prev');
    this.lightboxNext = document.getElementById('lightbox-next');
  }

  init() {
    this.renderGallery();
    this.setupLightbox();
  }

  renderGallery() {
    CONFIG.galleryImages.forEach((image, index) => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.innerHTML = `
        <img src="${image.src}" alt="${image.caption}" loading="lazy">
        <div class="gallery-overlay">
          <p class="gallery-caption">${image.caption}</p>
        </div>
      `;

      item.addEventListener('click', () => this.openLightbox(index));
      this.grid.appendChild(item);
    });
  }

  setupLightbox() {
    this.lightboxClose.addEventListener('click', () => this.closeLightbox());
    this.lightboxPrev.addEventListener('click', () => this.navigateLightbox(-1));
    this.lightboxNext.addEventListener('click', () => this.navigateLightbox(1));

    this.lightbox.addEventListener('click', (e) => {
      if (e.target === this.lightbox) {
        this.closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!this.lightbox.classList.contains('active')) return;

      if (e.key === 'Escape') this.closeLightbox();
      if (e.key === 'ArrowLeft') this.navigateLightbox(-1);
      if (e.key === 'ArrowRight') this.navigateLightbox(1);
    });
  }

  openLightbox(index) {
    currentLightboxIndex = index;
    this.lightboxImg.src = CONFIG.galleryImages[index].src;
    this.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    this.lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  navigateLightbox(direction) {
    currentLightboxIndex += direction;

    if (currentLightboxIndex < 0) {
      currentLightboxIndex = CONFIG.galleryImages.length - 1;
    } else if (currentLightboxIndex >= CONFIG.galleryImages.length) {
      currentLightboxIndex = 0;
    }

    this.updateLightboxImage();
  }

  updateLightboxImage() {
    this.lightboxImg.src = CONFIG.galleryImages[currentLightboxIndex].src;
  }

  rotateImage(degrees) {
    const currentRotation = parseInt(this.lightboxImg.dataset.rotation || '0');
    const newRotation = currentRotation + degrees;
    this.lightboxImg.dataset.rotation = newRotation;
    this.lightboxImg.style.transform = `rotate(${newRotation}deg)`;
  }

  flipImage(axis) {
    const scaleX = this.lightboxImg.dataset.scaleX || '1';
    const scaleY = this.lightboxImg.dataset.scaleY || '1';

    if (axis === 'horizontal') {
      const newScaleX = scaleX === '1' ? '-1' : '1';
      this.lightboxImg.dataset.scaleX = newScaleX;
    } else {
      const newScaleY = scaleY === '1' ? '-1' : '1';
      this.lightboxImg.dataset.scaleY = newScaleY;
    }

    const finalScaleX = this.lightboxImg.dataset.scaleX || '1';
    const finalScaleY = this.lightboxImg.dataset.scaleY || '1';
    const rotation = this.lightboxImg.dataset.rotation || '0';

    this.lightboxImg.style.transform = `rotate(${rotation}deg) scaleX(${finalScaleX}) scaleY(${finalScaleY})`;
  }
}

// === CAMERA ===
class Camera {
  constructor() {
    this.video = document.getElementById('video-preview');
    this.canvas = document.getElementById('photo-canvas');
    this.overlayCanvas = document.getElementById('overlay-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.overlayCtx = this.overlayCanvas.getContext('2d');

    this.startBtn = document.getElementById('start-camera-btn');
    this.captureBtn = document.getElementById('capture-btn');
    this.stopBtn = document.getElementById('stop-camera-btn');
    this.toggleFrameBtn = document.getElementById('toggle-frame-btn');
    this.statusDiv = document.getElementById('camera-status');

    this.capturedSection = document.getElementById('captured-photos-section');
    this.capturedGrid = document.getElementById('captured-grid');

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.startBtn.addEventListener('click', () => this.startCamera());
    this.captureBtn.addEventListener('click', () => this.capturePhoto());
    this.stopBtn.addEventListener('click', () => this.stopCamera());
    this.toggleFrameBtn.addEventListener('click', () => this.toggleFrame());
  }

  async startCamera() {
    try {
      this.updateStatus('Starting camera...');

      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      };

      cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = cameraStream;

      this.video.addEventListener('loadedmetadata', () => {
        this.overlayCanvas.width = this.video.videoWidth;
        this.overlayCanvas.height = this.video.videoHeight;
        this.drawFrame();
      });

      this.updateStatus('Camera is active! Ready to capture 📸');
      this.startBtn.disabled = true;
      this.captureBtn.disabled = false;
      this.stopBtn.disabled = false;
      this.toggleFrameBtn.disabled = false;

    } catch (error) {
      console.error('Camera error:', error);
      this.updateStatus('❌ Camera access denied. Please check permissions.');
    }
  }

  stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      this.video.srcObject = null;
      cameraStream = null;
    }

    this.updateStatus('Camera stopped. Click "Start Camera" to begin again.');
    this.startBtn.disabled = false;
    this.captureBtn.disabled = true;
    this.stopBtn.disabled = true;
    this.toggleFrameBtn.disabled = true;
  }

  toggleFrame() {
    showFrame = !showFrame;
    this.toggleFrameBtn.textContent = showFrame ? '🖼️ Hide Frame' : '🖼️ Show Frame';
    this.drawFrame();
  }

  drawFrame() {
    if (!showFrame) {
      this.overlayCtx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
      return;
    }

    const width = this.overlayCanvas.width;
    const height = this.overlayCanvas.height;

    this.overlayCtx.clearRect(0, 0, width, height);

    // Draw decorative birthday frame
    this.overlayCtx.strokeStyle = 'rgba(255, 107, 157, 0.8)';
    this.overlayCtx.lineWidth = 10;
    this.overlayCtx.strokeRect(20, 20, width - 40, height - 40);

    // Draw corner decorations
    const cornerSize = 60;
    this.overlayCtx.fillStyle = 'rgba(255, 107, 157, 0.6)';

    // Top-left
    this.overlayCtx.beginPath();
    this.overlayCtx.moveTo(20, 20);
    this.overlayCtx.lineTo(20 + cornerSize, 20);
    this.overlayCtx.lineTo(20, 20 + cornerSize);
    this.overlayCtx.closePath();
    this.overlayCtx.fill();

    // Top-right
    this.overlayCtx.beginPath();
    this.overlayCtx.moveTo(width - 20, 20);
    this.overlayCtx.lineTo(width - 20 - cornerSize, 20);
    this.overlayCtx.lineTo(width - 20, 20 + cornerSize);
    this.overlayCtx.closePath();
    this.overlayCtx.fill();

    // Bottom-left
    this.overlayCtx.beginPath();
    this.overlayCtx.moveTo(20, height - 20);
    this.overlayCtx.lineTo(20 + cornerSize, height - 20);
    this.overlayCtx.lineTo(20, height - 20 - cornerSize);
    this.overlayCtx.closePath();
    this.overlayCtx.fill();

    // Bottom-right
    this.overlayCtx.beginPath();
    this.overlayCtx.moveTo(width - 20, height - 20);
    this.overlayCtx.lineTo(width - 20 - cornerSize, height - 20);
    this.overlayCtx.lineTo(width - 20, height - 20 - cornerSize);
    this.overlayCtx.closePath();
    this.overlayCtx.fill();

    // Draw text
    this.overlayCtx.font = 'bold 36px "Playfair Display"';
    this.overlayCtx.fillStyle = '#fff';
    this.overlayCtx.strokeStyle = 'rgba(255, 107, 157, 0.8)';
    this.overlayCtx.lineWidth = 3;
    this.overlayCtx.textAlign = 'center';

    const text = '🎉 Happy Birthday! 🎂';
    this.overlayCtx.strokeText(text, width / 2, height - 50);
    this.overlayCtx.fillText(text, width / 2, height - 50);

    // Add date
    const date = new Date().toLocaleDateString('vi-VN');
    this.overlayCtx.font = '20px "Inter"';
    this.overlayCtx.fillText(date, width / 2, height - 80);
  }

  capturePhoto() {
    if (!cameraStream) return;

    // Set canvas size to video size
    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;

    // Draw video frame
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);

    // Draw frame overlay if enabled
    if (showFrame) {
      this.ctx.drawImage(this.overlayCanvas, 0, 0);
    }

    // Convert to blob and download
    this.canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const timestamp = new Date().getTime();

      // Add to captured photos
      capturedPhotos.push(url);
      this.displayCapturedPhoto(url);

      // Auto-download
      const a = document.createElement('a');
      a.href = url;
      a.download = `birthday-photo-${timestamp}.jpg`;
      a.click();

      this.updateStatus(`✅ Photo captured! Total: ${capturedPhotos.length}`);
    }, 'image/jpeg', 0.95);
  }

  displayCapturedPhoto(url) {
    // Show captured photos section
    this.capturedSection.style.display = 'block';

    const item = document.createElement('div');
    item.className = 'captured-item';
    item.innerHTML = `<img src="${url}" alt="Captured Photo">`;

    item.addEventListener('click', () => {
      // Open in lightbox
      const lightbox = document.getElementById('lightbox');
      const lightboxImg = document.getElementById('lightbox-img');
      lightboxImg.src = url;
      lightbox.classList.add('active');
    });

    this.capturedGrid.insertBefore(item, this.capturedGrid.firstChild);
  }

  updateStatus(message) {
    this.statusDiv.textContent = message;
  }
}

// === GESTURE CONTROL + INTEGRATION ===
let gestureController = null;

function setupGestureListeners() {
  document.addEventListener('gesture-detected', (e) => {
    const { gesture } = e.detail;

    // If lightbox is open, use gestures to navigate
    const lightbox = document.getElementById('lightbox');
    if (lightbox.classList.contains('active')) {
      handleLightboxGesture(gesture);
    }
  });
}

function handleLightboxGesture(gesture) {
  switch(gesture) {
    case 'swipe-left':
      gallery.navigateLightbox(1); // Next image
      break;
    case 'swipe-right':
      gallery.navigateLightbox(-1); // Previous image
      break;
    case 'swipe-up':
      gallery.rotateImage(90); // Rotate clockwise
      break;
    case 'swipe-down':
      gallery.rotateImage(-90); // Rotate counter-clockwise
      break;
    case 'heart':
      gallery.flipImage('horizontal'); // Flip to view different angle
      setTimeout(() => {
        gallery.flipImage('vertical'); // Add vertical flip for effect
      }, 200);
      break;
  }
}

// === INITIALIZATION ===
const journey = new JourneyIntro();
const gallery = new Gallery();
const camera = new Camera();

// Start the journey animation
document.addEventListener('DOMContentLoaded', () => {
  journey.init();
});

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});
