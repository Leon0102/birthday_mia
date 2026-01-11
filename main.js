// ===================================
// BIRTHDAY WEBSITE - 3D FLOWER CAROUSEL
// ===================================

// === CONFIGURATION ===
const CONFIG = {
  journeyDuration: 5000,
  particleCount: 50,
  totalItems: 6, // Only gallery photos
  rotationDegrees: 60, // 360 / 6 items
  galleryImages: [
    'assets/images/photo1.jpg',
    'assets/images/photo2.jpg',
    'assets/images/photo3.jpg',
    'assets/images/photo4.jpg',
    'assets/images/photo5.jpg',
    'assets/images/photo6.jpg',
  ]
};

// === STATE ===
let currentRotation = 0;
let gestureController = null;
let cameraStream = null;
let showFrame = true;

// === JOURNEY ANIMATION (reuse from old code) ===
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
      initCarousel();
    }, 1000);
  }
}

// === 3D CAROUSEL ===
function initCarousel() {
  const carousel = document.getElementById('carousel');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  // Pause auto-rotation on hover
  carousel.addEventListener('mouseenter', () => {
    carousel.classList.add('paused');
  });

  carousel.addEventListener('mouseleave', () => {
    carousel.classList.remove('paused');
  });

  // Manual rotation
  prevBtn.addEventListener('click', () => rotateCarousel(-1));
  nextBtn.addEventListener('click', () => rotateCarousel(1));

  // Click on gallery cards to open lightbox
  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const imageIndex = parseInt(card.dataset.image);
      openLightbox(imageIndex);
    });
  });

  // Camera buttons
  setupCamera();
}

function rotateCarousel(direction) {
  const carousel = document.getElementById('carousel');
  currentRotation += direction * CONFIG.rotationDegrees;

  // Pause animation temporarily
  carousel.classList.add('paused');
  carousel.style.animation = 'none';
  carousel.style.transform = `translate(-50%, -50%) rotateY(${currentRotation}deg)`;

  // Resume animation after rotation
  setTimeout(() => {
    carousel.classList.remove('paused');
    carousel.style.animation = '';
  }, 500);
}

// === GESTURE CONTROL ===
function setupGestureListeners() {
  document.addEventListener('gesture-detected', (e) => {
    const { gesture } = e.detail;

    const lightbox = document.getElementById('lightbox');
    if (lightbox.classList.contains('active')) {
      // Lightbox gestures
      handleLightboxGesture(gesture);
    } else {
      // Carousel gestures
      handleCarouselGesture(gesture);
    }
  });
}

function handleCarouselGesture(gesture) {
  switch(gesture) {
    case 'swipe-left':
      rotateCarousel(1);
      break;
    case 'swipe-right':
      rotateCarousel(-1);
      break;
  }
}

function handleLightboxGesture(gesture) {
  switch(gesture) {
    case 'swipe-left':
      navigateLightbox(1);
      break;
    case 'swipe-right':
      navigateLightbox(-1);
      break;
  }
}

// === LIGHTBOX ===
let currentLightboxIndex = 0;

function openLightbox(index) {
  currentLightboxIndex = index;
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');

  lightboxImg.src = CONFIG.galleryImages[index];
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('active');
  document.body.style.overflow = 'auto';
}

function navigateLightbox(direction) {
  currentLightboxIndex += direction;

  if (currentLightboxIndex < 0) {
    currentLightboxIndex = CONFIG.galleryImages.length - 1;
  } else if (currentLightboxIndex >= CONFIG.galleryImages.length) {
    currentLightboxIndex = 0;
  }

  const lightboxImg = document.getElementById('lightbox-img');
  lightboxImg.src = CONFIG.galleryImages[currentLightboxIndex];
}

// Lightbox controls
document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
document.getElementById('lightbox-prev')?.addEventListener('click', () => navigateLightbox(-1));
document.getElementById('lightbox-next')?.addEventListener('click', () => navigateLightbox(1));

document.getElementById('lightbox')?.addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox.classList.contains('active')) return;

  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});


// === INITIALIZATION ===
const journey = new JourneyIntro();

document.addEventListener('DOMContentLoaded', () => {
  journey.init();
});
// === CAMERA (Photo Capture) ===
let capturedPhotos = [];

function setupCamera() {
  const openModalBtn = document.getElementById('open-camera-modal-btn');
  const cameraModal = document.getElementById('camera-modal');
  const cameraClose = document.getElementById('camera-close');
  const video = document.getElementById('video-preview');
  const captureBtn = document.getElementById('capture-photo-btn');
  const toggleFrameBtn = document.getElementById('toggle-frame-btn');
  const photoCanvas = document.getElementById('photo-canvas');
  const overlayCanvas = document.getElementById('overlay-canvas');
  const capturedPreview = document.getElementById('captured-photos-preview');
  const capturedGrid = document.getElementById('captured-grid-modal');

  let localStream = null;

  if (!openModalBtn) return;

  // Open camera modal
  openModalBtn.addEventListener('click', async () => {
    cameraModal.classList.add('active');

    try {
      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      };

      localStream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = localStream;

      // Wait for video to load
      video.onloadedmetadata = () => {
        overlayCanvas.width = video.videoWidth;
        overlayCanvas.height = video.videoHeight;
        drawBirthdayFrame();
      };

    } catch (error) {
      console.error('Camera error:', error);
      alert('Không thể mở camera. Vui lòng kiểm tra quyền truy cập.');
      cameraModal.classList.remove('active');
    }
  });

  // Close camera modal
  cameraClose.addEventListener('click', () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      video.srcObject = null;
      localStream = null;
    }
    cameraModal.classList.remove('active');
  });

  // Toggle frame
  toggleFrameBtn.addEventListener('click', () => {
    if (showFrame) {
      const ctx = overlayCanvas.getContext('2d');
      ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      showFrame = false;
      toggleFrameBtn.textContent = '🖼️ Show Frame';
    } else {
      drawBirthdayFrame();
      showFrame = true;
      toggleFrameBtn.textContent = '🖼️ Hide Frame';
    }
  });

  // Capture photo
  captureBtn.addEventListener('click', () => {
    if (!localStream) return;

    photoCanvas.width = video.videoWidth;
    photoCanvas.height = video.videoHeight;

    const ctx = photoCanvas.getContext('2d');
    ctx.drawImage(video, 0, 0, photoCanvas.width, photoCanvas.height);

    // Draw frame overlay if enabled
    if (showFrame) {
      ctx.drawImage(overlayCanvas, 0, 0);
    }

    // Convert to blob and save
    photoCanvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const timestamp = new Date().getTime();

      capturedPhotos.push(url);
      displayCapturedPhoto(url);

      // Auto-download
      const a = document.createElement('a');
      a.href = url;
      a.download = `birthday-${timestamp}.jpg`;
      a.click();

      alert(`✅ Đã chụp ${capturedPhotos.length} ảnh!`);
    }, 'image/jpeg', 0.95);
  });

  function drawBirthdayFrame() {
    const ctx = overlayCanvas.getContext('2d');
    const width = overlayCanvas.width;
    const height = overlayCanvas.height;

    ctx.clearRect(0, 0, width, height);

    // Draw frame border
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.8)';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Draw text
    ctx.font = 'bold 36px "Playfair Display"';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.8)';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';

    const text = '🎉 Happy Birthday! 🎂';
    ctx.strokeText(text, width / 2, height - 50);
    ctx.fillText(text, width / 2, height - 50);

    // Add date
    const date = new Date().toLocaleDateString('vi-VN');
    ctx.font = '20px "Inter"';
    ctx.fillText(date, width / 2, height - 80);
  }

  function displayCapturedPhoto(url) {
    capturedPreview.style.display = 'block';

    const item = document.createElement('div');
    item.className = 'captured-item-modal';
    item.innerHTML = `<img src="${url}" alt="Captured">`;

    item.addEventListener('click', () => {
      openLightbox(capturedPhotos.indexOf(url));
    });

    capturedGrid.insertBefore(item, capturedGrid.firstChild);
  }
}
