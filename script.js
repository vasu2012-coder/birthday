// ===== BIRTHDAY EXPERIENCE ENGINE =====

// Scene management
const scenes = ['scene-entrance', 'scene-wish', 'scene-memories', 'scene-letter', 'scene-final'];
let currentScene = 0;
let candlesBlown = 0;
const totalCandles = 5;

// ===== UTILITY FUNCTIONS =====
function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

function switchScene(targetIndex) {
    scenes.forEach((id, i) => {
        const el = document.getElementById(id);
        if (i === targetIndex) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });
    currentScene = targetIndex;

    // Trigger scene-specific animations
    if (targetIndex === 1) initWishScene();
    if (targetIndex === 2) initMemoriesScene();
    if (targetIndex === 3) initLetterScene();
    if (targetIndex === 4) initFinalScene();
}

// ===== STARS BACKGROUND =====
function createStars(containerId, count = 80) {
    const container = document.getElementById(containerId);
    if (!container) return;
    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--dur', randomBetween(2, 5) + 's');
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.width = randomBetween(1, 4) + 'px';
        star.style.height = star.style.width;
        container.appendChild(star);
    }
}

// Initialize stars for all scenes
createStars('stars-entrance', 100);
createStars('stars-wish', 80);
createStars('stars-memories', 80);
createStars('stars-letter', 60);

// ===== SCENE 0: ENVELOPE =====
const envelopeWrapper = document.getElementById('envelope-wrapper');
const envelope = document.getElementById('envelope');

envelopeWrapper.addEventListener('click', () => {
    envelope.classList.add('opened');
    setTimeout(() => {
        switchScene(1);
    }, 1200);
});

// ===== SCENE 1: WISH + CAKE =====
function initWishScene() {
    const title = document.getElementById('wish-title');
    const subtitle = document.getElementById('wish-subtitle');
    const cakeContainer = document.getElementById('cake-container');

    setTimeout(() => title.classList.add('animate'), 200);
    setTimeout(() => subtitle.classList.add('animate'), 600);
    setTimeout(() => cakeContainer.classList.add('animate'), 1000);

    createCandles();
    startFireworks();
}

function createCandles() {
    const row = document.getElementById('candles-row');
    row.innerHTML = '';
    candlesBlown = 0;

    for (let i = 0; i < totalCandles; i++) {
        const candle = document.createElement('div');
        candle.className = 'candle';
        candle.innerHTML = `
            <div class="candle-flame" data-candle="${i}"></div>
            <div class="candle-stick"></div>
        `;
        candle.addEventListener('click', () => blowCandle(i));
        row.appendChild(candle);
    }
}

function blowCandle(index) {
    const flames = document.querySelectorAll('.candle-flame');
    const flame = flames[index];
    if (flame && !flame.classList.contains('blown')) {
        flame.classList.add('blown');
        candlesBlown++;
        
        // Smoke puff
        createSmokePuff(flame);

        if (candlesBlown >= totalCandles) {
            const blowText = document.getElementById('blow-text');
            blowText.textContent = '🎉 Wish made! 🎉';
            blowText.style.color = '#ff6b9d';
            
            setTimeout(() => {
                document.getElementById('btn-to-memories').style.display = 'inline-block';
                document.getElementById('btn-to-memories').style.animation = 'titleReveal 0.6s ease forwards';
            }, 800);
        }
    }
}

function createSmokePuff(flame) {
    const rect = flame.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
        const smoke = document.createElement('div');
        smoke.style.cssText = `
            position: fixed;
            left: ${rect.left + rect.width / 2}px;
            top: ${rect.top}px;
            width: 6px;
            height: 6px;
            background: rgba(200,200,200,0.6);
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            transition: all 1s ease-out;
        `;
        document.body.appendChild(smoke);
        
        requestAnimationFrame(() => {
            smoke.style.transform = `translate(${randomBetween(-20, 20)}px, ${randomBetween(-40, -60)}px)`;
            smoke.style.opacity = '0';
            smoke.style.width = '15px';
            smoke.style.height = '15px';
        });

        setTimeout(() => smoke.remove(), 1200);
    }
}

// ===== FIREWORKS =====
function startFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#f5c518', '#ff6b9d', '#a855f7', '#3b82f6', '#14b8a6', '#ff9800', '#e91e63'];
    let animId;

    function createBurst(x, y) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const count = 40;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = randomBetween(2, 6);
            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: randomBetween(0.012, 0.025),
                color,
                size: randomBetween(2, 4)
            });
        }
    }

    function animate() {
        ctx.fillStyle = 'rgba(10, 10, 26, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.04; // gravity
            p.life -= p.decay;
            p.vx *= 0.99;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;

        if (currentScene === 1) {
            animId = requestAnimationFrame(animate);
        }
    }

    // Launch fireworks periodically
    function launchFirework() {
        if (currentScene !== 1) return;
        createBurst(randomBetween(100, canvas.width - 100), randomBetween(80, canvas.height * 0.5));
        setTimeout(launchFirework, randomBetween(600, 1800));
    }

    animate();
    launchFirework();
    // Initial bursts
    setTimeout(() => createBurst(canvas.width * 0.3, canvas.height * 0.3), 300);
    setTimeout(() => createBurst(canvas.width * 0.7, canvas.height * 0.25), 600);
}

// ===== SCENE 2: MEMORIES =====
function initMemoriesScene() {
    const cards = document.querySelectorAll('.photo-card');
    cards.forEach((card, i) => {
        setTimeout(() => card.classList.add('visible'), 200 + i * 200);
    });
}

// ===== SCENE 3: LETTER =====
function initLetterScene() {
    const paper = document.getElementById('letter-paper');
    paper.classList.add('animate');

    const paragraphs = document.querySelectorAll('#letter-body p');
    paragraphs.forEach((p, i) => {
        setTimeout(() => p.classList.add('reveal'), 800 + i * 500);
    });
}

// ===== SCENE 4: FINAL CELEBRATION =====
function initFinalScene() {
    startConfetti();
    spawnFloatingEmojis();
}

function startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confettiPieces = [];
    const confettiColors = ['#f5c518', '#ff6b9d', '#a855f7', '#3b82f6', '#14b8a6', '#ff9800', '#e91e63', '#00e676', '#ff5252'];

    for (let i = 0; i < 200; i++) {
        confettiPieces.push({
            x: randomBetween(0, canvas.width),
            y: randomBetween(-canvas.height, 0),
            w: randomBetween(6, 12),
            h: randomBetween(4, 8),
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
            vy: randomBetween(1, 4),
            vx: randomBetween(-1, 1),
            rotation: randomBetween(0, 360),
            rotSpeed: randomBetween(-5, 5),
            wobble: randomBetween(0, Math.PI * 2),
            wobbleSpeed: randomBetween(0.02, 0.06)
        });
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confettiPieces.forEach(c => {
            c.y += c.vy;
            c.x += c.vx + Math.sin(c.wobble) * 0.5;
            c.rotation += c.rotSpeed;
            c.wobble += c.wobbleSpeed;

            if (c.y > canvas.height + 20) {
                c.y = randomBetween(-50, -10);
                c.x = randomBetween(0, canvas.width);
            }

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate((c.rotation * Math.PI) / 180);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();
        });

        if (currentScene === 4) {
            requestAnimationFrame(animateConfetti);
        }
    }

    animateConfetti();
}

function spawnFloatingEmojis() {
    const emojis = ['🎈', '🎁', '🎊', '🥳', '🎆', '💖', '🎂', '🎉', '⭐', '🌟', '✨', '💫'];
    const container = document.getElementById('floating-elements');

    function spawnOne() {
        if (currentScene !== 4) return;

        const emoji = document.createElement('div');
        emoji.className = 'floating-emoji';
        emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        emoji.style.left = randomBetween(5, 95) + '%';
        emoji.style.setProperty('--dur', randomBetween(3, 7) + 's');
        emoji.style.fontSize = randomBetween(1.2, 2.8) + 'rem';
        container.appendChild(emoji);

        setTimeout(() => emoji.remove(), 7000);
        setTimeout(spawnOne, randomBetween(200, 600));
    }

    spawnOne();
}

// ===== NAVIGATION BUTTONS =====
document.getElementById('btn-to-memories').addEventListener('click', () => switchScene(2));
document.getElementById('btn-to-letter').addEventListener('click', () => switchScene(3));
document.getElementById('btn-celebrate').addEventListener('click', () => switchScene(4));
document.getElementById('btn-replay').addEventListener('click', () => {
    // Reset states
    envelope.classList.remove('opened');
    document.getElementById('wish-title').classList.remove('animate');
    document.getElementById('wish-subtitle').classList.remove('animate');
    document.getElementById('cake-container').classList.remove('animate');
    document.getElementById('btn-to-memories').style.display = 'none';
    document.getElementById('blow-text').textContent = '🌬️ Click the candles to blow them out!';
    document.getElementById('blow-text').style.color = '';
    document.querySelectorAll('.photo-card').forEach(c => c.classList.remove('visible'));
    document.getElementById('letter-paper').classList.remove('animate');
    document.querySelectorAll('#letter-body p').forEach(p => p.classList.remove('reveal'));
    document.getElementById('floating-elements').innerHTML = '';
    switchScene(0);
});

// ===== MUSIC (Web Audio API - Birthday Tune) =====
let audioCtx = null;
let musicPlaying = false;
let musicInterval = null;
const musicToggle = document.getElementById('music-toggle');

function playBirthdayTune() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Happy Birthday melody (simplified)
    const notes = [
        { freq: 264, dur: 0.3 }, { freq: 264, dur: 0.15 }, { freq: 297, dur: 0.45 },
        { freq: 264, dur: 0.45 }, { freq: 352, dur: 0.45 }, { freq: 330, dur: 0.9 },
        { freq: 264, dur: 0.3 }, { freq: 264, dur: 0.15 }, { freq: 297, dur: 0.45 },
        { freq: 264, dur: 0.45 }, { freq: 396, dur: 0.45 }, { freq: 352, dur: 0.9 },
        { freq: 264, dur: 0.3 }, { freq: 264, dur: 0.15 }, { freq: 528, dur: 0.45 },
        { freq: 440, dur: 0.45 }, { freq: 352, dur: 0.45 }, { freq: 330, dur: 0.45 }, { freq: 297, dur: 0.9 },
        { freq: 470, dur: 0.3 }, { freq: 470, dur: 0.15 }, { freq: 440, dur: 0.45 },
        { freq: 352, dur: 0.45 }, { freq: 396, dur: 0.45 }, { freq: 352, dur: 0.9 },
    ];

    let time = audioCtx.currentTime + 0.1;

    notes.forEach(note => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = note.freq;
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.12, time + 0.05);
        gain.gain.linearRampToValueAtTime(0.08, time + note.dur * 0.6);
        gain.gain.linearRampToValueAtTime(0, time + note.dur);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(time);
        osc.stop(time + note.dur + 0.05);

        time += note.dur;
    });

    // Loop the melody
    const totalDuration = notes.reduce((sum, n) => sum + n.dur, 0) * 1000;
    musicInterval = setTimeout(() => {
        if (musicPlaying) playBirthdayTune();
    }, totalDuration + 500);
}

musicToggle.addEventListener('click', () => {
    if (musicPlaying) {
        musicPlaying = false;
        clearTimeout(musicInterval);
        musicToggle.classList.remove('playing');
        musicToggle.textContent = '🔇';
    } else {
        musicPlaying = true;
        playBirthdayTune();
        musicToggle.classList.add('playing');
        musicToggle.textContent = '🎵';
    }
});

// ===== HANDLE RESIZE =====
window.addEventListener('resize', () => {
    const fw = document.getElementById('fireworks-canvas');
    if (fw) { fw.width = window.innerWidth; fw.height = window.innerHeight; }
    const cc = document.getElementById('confetti-canvas');
    if (cc) { cc.width = window.innerWidth; cc.height = window.innerHeight; }
});
