// BIRTHDAY FIREWORKS - 18 PHOTOS (12 Unique + 6 Duplicates)

const CONFIG = {
  journeyDuration: 5000,
  particleCount: 50,
  // 12 Unique photos + 6 duplicates = 18 total
  galleryImages: [
    'assets/images/photo1.jpeg', 'assets/images/photo2.jpeg', 'assets/images/photo3.jpeg',
    'assets/images/photo4.jpeg', 'assets/images/photo5.jpeg', 'assets/images/photo6.jpeg',
    'assets/images/photo7.jpeg', 'assets/images/photo8.jpeg', 'assets/images/photo9.jpeg',
    'assets/images/photo10.jpeg', 'assets/images/photo11.jpeg', 'assets/images/photo12.jpeg',
    // Duplicates to reach 18
    'assets/images/photo1.jpeg', 'assets/images/photo2.jpeg', 'assets/images/photo3.jpeg',
    'assets/images/photo4.jpeg', 'assets/images/photo5.jpeg', 'assets/images/photo6.jpeg',
  ],
  burstDuration: 4000,
  photosPerBurst: 9, 
  autoLaunchInterval: 5000,
  particlesPerExplosion: 60,
  starCount: 100
};

let isLaunching = false;

// JOURNEY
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
    setTimeout(() => this.endJourney(), CONFIG.journeyDuration);
  }
  createParticles() {
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = (Math.random() * 100) + '%';
      p.style.top = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 10) + 's';
      p.style.animationDuration = (5 + Math.random() * 10) + 's';
      this.particlesContainer.appendChild(p);
    }
  }
  animateLoading() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress >= 100) { progress = 100; clearInterval(interval); }
      this.loadingProgress.style.width = progress + '%';
    }, 200);
  }
  endJourney() {
    this.intro.style.transition = 'opacity 1s';
    this.intro.style.opacity = '0';
    setTimeout(() => {
      this.intro.style.display = 'none';
      this.mainContent.classList.add('active');
      createStars();
      initFireworks();
    }, 1000);
  }
}

// STARS
function createStars() {
  const container = document.createElement('div');
  container.className = 'stars';
  const mc = document.getElementById('main-content');
  mc.insertBefore(container, mc.firstChild);
  
  for (let i = 0; i < CONFIG.starCount; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 3 + 1;
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.setProperty('--duration', (Math.random() * 3 + 1) + 's');
    s.style.setProperty('--opacity', Math.random() * 0.7 + 0.3);
    container.appendChild(s);
  }
}

// FIREWORKS
function initFireworks() {
  const canvas = document.getElementById('fireworks-canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
  launchFireworks();
  setInterval(() => launchFireworks(), CONFIG.autoLaunchInterval);
}

function launchFireworks() {
  if (isLaunching) return;
  isLaunching = true;
  
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height - 50; 
  
  drawFireworks(ctx, cx, cy);
  
  setTimeout(() => {
    burstPhotos();
    setTimeout(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      isLaunching = false;
    }, 800);
  }, 400);
}

function drawFireworks(ctx, cx, cy) {
  const colors = ['#ff6b9d', '#a55eea', '#ffa502', '#54a0ff', '#ff9ff3', '#00d2d3'];
  for (let i = 0; i < CONFIG.particlesPerExplosion; i++) {
    const angle = Math.PI + (Math.PI * i) / CONFIG.particlesPerExplosion;
    const v = 3 + Math.random() * 5;
    animateParticle(ctx, cx, cy, angle, v, colors[i % colors.length]);
  }
}

function animateParticle(ctx, x, y, angle, v, color) {
  let alpha = 1, dist = 0;
  function draw() {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    x += Math.cos(angle) * v;
    y += Math.sin(angle) * v;
    dist += v;
    alpha -= 0.02;
    v *= 0.97;
    if (dist < 200) requestAnimationFrame(draw);
  }
  draw();
}

function burstPhotos() {
  const container = document.getElementById('photo-burst');
  container.innerHTML = '';
  
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cx = w / 2;
  const cy = h - 50;
  
  let photos = [...CONFIG.galleryImages].sort(() => Math.random() - 0.5).slice(0, CONFIG.photosPerBurst);
  
  const targets = [];
  
  // Left Cluster
  targets.push({ x: w * 0.1, y: h * 0.5 });
  targets.push({ x: w * 0.15, y: h * 0.7 });
  targets.push({ x: w * 0.25, y: h * 0.8 });
  targets.push({ x: w * 0.08, y: h * 0.85 });
  
  // Right Cluster
  targets.push({ x: w * 0.9, y: h * 0.5 });
  targets.push({ x: w * 0.85, y: h * 0.7 });
  targets.push({ x: w * 0.75, y: h * 0.8 });
  targets.push({ x: w * 0.92, y: h * 0.85 });
  
  // Bottom Center
  targets.push({ x: w * 0.4, y: h * 0.85 });
  targets.push({ x: w * 0.6, y: h * 0.85 });
  targets.push({ x: w * 0.18, y: h * 0.6 });
  targets.push({ x: w * 0.82, y: h * 0.6 });

  targets.sort(() => Math.random() - 0.5);
  
  photos.forEach((img, i) => {
    setTimeout(() => {
      const pos = targets[i % targets.length];
      const tx = pos.x + (Math.random() * 40 - 20);
      const ty = pos.y + (Math.random() * 40 - 20);
      createPhoto(img, cx, cy, tx, ty);
    }, i * 100);
  });
}

function createPhoto(imgSrc, startX, startY, targetX, targetY) {
  const container = document.getElementById('photo-burst');
  const photo = document.createElement('div');
  photo.className = 'photo-item';
  
  const img = document.createElement('img');
  img.src = imgSrc;
  photo.appendChild(img);
  
  const ox = 120, oy = 80;
  
  photo.style.left = (startX - ox) + 'px';
  photo.style.top = (startY - oy) + 'px';
  photo.style.opacity = '0';
  photo.style.transform = 'scale(0)';
  container.appendChild(photo);
  
  setTimeout(() => {
    photo.style.transition = 'all 1.2s cubic-bezier(0.2, 0.8, 0.2, 1)';
    photo.style.left = (targetX - ox) + 'px';
    photo.style.top = (targetY - oy) + 'px';
    photo.style.opacity = '1';
    photo.style.transform = 'scale(1) rotate(' + ((Math.random() - 0.5) * 20) + 'deg)';
  }, 50);
  
  photo.addEventListener('click', () => {
    const idx = CONFIG.galleryImages.indexOf(imgSrc);
    if (idx >= 0) openLightbox(idx);
  });
  
  setTimeout(() => {
    photo.style.transition = 'all 1s ease-out';
    photo.style.opacity = '0';
    photo.style.transform += ' scale(0.5)';
    setTimeout(() => photo.remove(), 1000);
  }, CONFIG.burstDuration);
}

// LIGHTBOX
let lbIndex = 0;
function openLightbox(i) {
  lbIndex = i;
  document.getElementById('lightbox-img').src = CONFIG.galleryImages[i];
  document.getElementById('lightbox').classList.add('active');
}
function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
}
function navLightbox(d) {
  lbIndex = (lbIndex + d + CONFIG.galleryImages.length) % CONFIG.galleryImages.length;
  document.getElementById('lightbox-img').src = CONFIG.galleryImages[lbIndex];
}
document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
document.getElementById('lightbox-prev')?.addEventListener('click', () => navLightbox(-1));
document.getElementById('lightbox-next')?.addEventListener('click', () => navLightbox(1));
document.getElementById('lightbox')?.addEventListener('click', e => { if (e.target.id === 'lightbox') closeLightbox(); });
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (!lb?.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navLightbox(-1);
  if (e.key === 'ArrowRight') navLightbox(1);
});

document.addEventListener('DOMContentLoaded', () => new JourneyIntro().init());
