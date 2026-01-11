/* ============================================
   🎊 WEBSITE CHÚC TẾT 2026 - CINEMATIC INTRO
   ============================================ */

const drumLoop = document.getElementById('drumLoop');
const drumHit = document.getElementById('drumHit');
const drumFinal = document.getElementById('drumFinal');
const fireworksSound = document.getElementById('fireworksSound');
const fireworksBg = document.getElementById('fireworksBg');
const bgMusic = document.getElementById('bgMusic');

const page1 = document.getElementById('page1');
const page2 = document.getElementById('page2');
const startBtn = document.getElementById('startBtn');
const soundToggle = document.getElementById('soundToggle');
const introText = document.getElementById('introText');

let soundEnabled = true;
let canvasCtx;
let canvasWidth, canvasHeight;
let fireworks = [];
let particles = [];
let animationFrameId;

// ==================== INITIALIZATION ====================
window.addEventListener('load', () => {
    // Sound settings
    if (drumLoop) drumLoop.volume = 0.3;
    if (drumHit) drumHit.volume = 0.5;
    if (drumFinal) drumFinal.volume = 0.6;
    if (fireworksSound) fireworksSound.volume = 0.3;
    if (fireworksBg) fireworksBg.volume = 0.2;
    if (bgMusic) bgMusic.volume = 0.5;

    // Attempt to play Main Music immediately on Page 1
    playMusicWithUnlock(bgMusic);

    // Start Cinematic Effects
    initCanvasFireworks();
    startTextRotation();
});

// Helper to handle Autoplay Policy
function playMusicWithUnlock(audio) {
    if (!soundEnabled || !audio) return;

    const playPromise = audio.play();

    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.log("Autoplay prevented. Waiting for user interaction.");
            // Add one-time click listener to start music
            const unlockHandler = () => {
                audio.play();
                document.removeEventListener('click', unlockHandler);
            };
            document.addEventListener('click', unlockHandler);
        });
    }
}

// ==================== SOUND LOGIC ====================
soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const soundOn = document.querySelector('.sound-on');
    const soundOff = document.querySelector('.sound-off');

    if (soundEnabled) {
        soundOn.style.display = 'block';
        soundOff.style.display = 'none';
        if (page1.classList.contains('active')) {
            playSound(drumLoop);
        } else {
            playSound(bgMusic);
        }
    } else {
        soundOn.style.display = 'none';
        soundOff.style.display = 'block';
        stopAllSounds();
    }
});

function playSound(audio) {
    if (soundEnabled && audio) audio.play().catch(e => console.log(e));
}

function stopSound(audio) {
    if (audio) { audio.pause(); if (audio !== bgMusic) audio.currentTime = 0; }
}

function stopAllSounds() {
    [drumLoop, drumHit, drumFinal, fireworksSound, fireworksBg, bgMusic].forEach(stopSound);
}

// ==================== CINEMATIC TEXT ROTATION ====================
function startTextRotation() {
    const texts = [
        "Chúc Mừng Năm Mới",
        "An Khang Thịnh Vượng",
        "Vạn Sự Như Ý",
        "Tấn Tài Tấn Lộc",
        "Mã Đáo Thành Công"
    ];
    let index = 0;

    setInterval(() => {
        index = (index + 1) % texts.length;

        // Simple Fade Effect
        introText.style.opacity = 0;
        introText.style.transform = "scale(0.9)";

        setTimeout(() => {
            introText.textContent = texts[index];
            introText.style.opacity = 1;
            introText.style.transform = "scale(1)";
        }, 500); // Wait for fade out
    }, 4000); // Change every 4 seconds
}

// ==================== PAGE TRANSITION ====================
startBtn.addEventListener('click', () => {
    playSound(drumHit);
    stopSound(drumLoop);

    // Animation Classes
    page1.classList.add('page-exit-anim');
    page2.classList.add('active');
    page2.classList.add('page-enter-anim');

    setTimeout(() => {
        page1.classList.remove('active', 'page-exit-anim');
        page2.classList.remove('page-enter-anim');

        // Stop Canvas to save performance
        cancelAnimationFrame(animationFrameId);

        // Page 2 Start
        playSound(bgMusic);
        createFireworksParticles('fireworksParticles'); // Simple DOM fireworks for Page 2
        createFlowerRain();

        setTimeout(() => {
            playSound(drumFinal);
            setTimeout(() => playSound(fireworksSound), 500);
        }, 1000);
    }, 1000);
});

// ==================== CANVAS FIREWORKS ENGINE (60FPS) ====================
function initCanvasFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    if (!canvas) return;

    canvasCtx = canvas.getContext('2d');

    // Resize handling
    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        canvasWidth = canvas.width;
        canvasHeight = canvas.height;
    };
    window.addEventListener('resize', resize);
    resize();

    // Loop
    function loop() {
        if (!page1.classList.contains('active')) return;

        animationFrameId = requestAnimationFrame(loop);

        // Clear with trail effect
        canvasCtx.globalCompositeOperation = 'destination-out';
        canvasCtx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trail length
        canvasCtx.fillRect(0, 0, canvasWidth, canvasHeight);

        canvasCtx.globalCompositeOperation = 'lighter';

        // Logic
        if (Math.random() < 0.05) { // Spawn rate
            fireworks.push(new Firework());
        }

        // Update & Draw Fireworks (Rockets)
        for (let i = fireworks.length - 1; i >= 0; i--) {
            fireworks[i].update();
            fireworks[i].draw();
            if (fireworks[i].dead) {
                // Explode!
                const particlesCount = Math.random() * 50 + 50;
                for (let j = 0; j < particlesCount; j++) {
                    particles.push(new Particle(fireworks[i].x, fireworks[i].y, fireworks[i].hue));
                }
                fireworks.splice(i, 1);
            }
        }

        // Update & Draw Particles (Explosion)
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].alpha <= 0) particles.splice(i, 1);
        }
    }
    loop();
}

class Firework {
    constructor() {
        this.x = Math.random() * canvasWidth;
        this.y = canvasHeight;
        this.targetY = Math.random() * (canvasHeight / 2);
        this.speed = Math.random() * 3 + 5;
        this.angle = -Math.PI / 2 + (Math.random() * 0.2 - 0.1);
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        this.hue = Math.floor(Math.random() * 50) + 30; // Gold/Orange hues (30-80)
        if (Math.random() > 0.8) this.hue = Math.floor(Math.random() * 360); // Random others
        this.dead = false;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // Gravity on rocket
        if (this.y <= this.targetY || this.vy >= 0) this.dead = true;
    }
    draw() {
        canvasCtx.beginPath();
        canvasCtx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        canvasCtx.fillStyle = `hsl(${this.hue}, 100%, 50%)`;
        canvasCtx.fill();
    }
}

class Particle {
    constructor(x, y, hue) {
        this.x = x;
        this.y = y;
        this.hue = hue;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.friction = 0.95;
        this.gravity = 0.1;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.005;
    }
    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }
    draw() {
        canvasCtx.save();
        canvasCtx.globalAlpha = this.alpha;
        canvasCtx.beginPath();
        canvasCtx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        canvasCtx.fillStyle = `hsl(${this.hue}, 100%, 60%)`;
        canvasCtx.fill();
        canvasCtx.restore();
    }
}

// ==================== PAGE 2 FUNCTIONS (DOM) ====================
function createFlowerRain() {
    const container = document.getElementById('p2-flower-rain');
    if (!container) return;
    const flowerTypes = [
        'radial-gradient(circle, #ffeb3b 30%, transparent 70%)',
        'radial-gradient(circle, #ff6b6b 30%, transparent 70%)',
    ];
    for (let i = 0; i < 30; i++) {
        const flower = document.createElement('div');
        flower.classList.add('flower');
        flower.style.left = `${Math.random() * 100}%`;
        flower.style.width = `${Math.random() * 15 + 10}px`;
        flower.style.height = flower.style.width;
        flower.style.backgroundImage = flowerTypes[Math.floor(Math.random() * flowerTypes.length)];
        flower.style.animationDuration = `${Math.random() * 5 + 5}s`;
        flower.style.animationDelay = `${Math.random() * 5}s`;
        container.appendChild(flower);
    }
}

function createFireworksParticles(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#ffd700', '#ff6b6b', '#ffed4e', '#fff', '#ff1493'];

    // DOM-based simple bursts for Page 2
    for (let i = 0; i < 8; i++) {
        setTimeout(() => createFireworkBurst(container, colors), i * 1000);
    }
    setInterval(() => {
        if (!soundEnabled && containerId === 'fireworksParticles') return;
        for (let i = 0; i < 8; i++) setTimeout(() => createFireworkBurst(container, colors), i * 1000);
    }, 8000);
}

function createFireworkBurst(container, colors) {
    const x = Math.random() * 80 + 10;
    const y = Math.random() * 60 + 10;
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'firework-particle';
        const angle = (Math.PI * 2 * i) / 30;
        const velocity = Math.random() * 100 + 50;
        p.style.cssText = `
            position: absolute; left: ${x}%; top: ${y}%; width: 4px; height: 4px;
            border-radius: 50%; background: ${color}; box-shadow: 0 0 10px ${color};
            pointer-events: none; animation: fireworkParticle 1.5s ease-out forwards;
            --tx: ${Math.cos(angle) * velocity}px; --ty: ${Math.sin(angle) * velocity}px;
        `;
        container.appendChild(p);
        setTimeout(() => p.remove(), 1500);
    }
}

// Disable Context Menu
document.addEventListener('contextmenu', e => e.preventDefault());
console.log('🎉 Cinematic Tet 2026 Loaded!');
