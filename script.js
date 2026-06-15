// ========== DARK / LIGHT MODE TOGGLE ==========
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
const html        = document.documentElement;

const savedTheme  = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const initTheme   = savedTheme || (prefersDark ? 'dark' : 'light');

html.setAttribute('data-theme', initTheme);
updateThemeIcon(initTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next    = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });
}

function updateThemeIcon(theme) {
    if (!themeIcon) return;
    themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// ========== PARTICLE BACKGROUND ==========
const canvas = document.getElementById('particleCanvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;

    function resizeCanvas() {
        canvas.width  = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
        particles = [];
        const count = Math.floor((canvas.width * canvas.height) / 12000);
        for (let i = 0; i < count; i++) {
            particles.push({
                x:   Math.random() * canvas.width,
                y:   Math.random() * canvas.height,
                r:   Math.random() * 2 + 0.5,
                dx:  (Math.random() - 0.5) * 0.4,
                dy:  (Math.random() - 0.5) * 0.4,
                op:  Math.random() * 0.5 + 0.1
            });
        }
    }

    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const isDark = html.getAttribute('data-theme') === 'dark';
        const color  = isDark ? '167, 139, 250' : '108, 60, 225';

        particles.forEach((p, i) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${color}, ${p.op})`;
            ctx.fill();

            // Draw lines to nearby particles
            particles.slice(i + 1).forEach(p2 => {
                const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(${color}, ${0.08 * (1 - dist / 100)})`;
                    ctx.lineWidth   = 0.5;
                    ctx.stroke();
                }
            });

            p.x += p.dx;
            p.y += p.dy;
            if (p.x < 0 || p.x > canvas.width)  p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height)  p.dy *= -1;
        });

        animFrame = requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    createParticles();
    drawParticles();

    window.addEventListener('resize', () => {
        cancelAnimationFrame(animFrame);
        resizeCanvas();
        createParticles();
        drawParticles();
    });
}

// ========== TYPING EFFECT ==========
const typingEl = document.getElementById('typingText');
const phrases  = [
    'IT Support · System Administrator',
    'Help Desk Technician',
    'Linux & Windows Admin',
    'Network Technician'
];
let phraseIdx  = 0;
let charIdx    = 0;
let isDeleting = false;

function typeLoop() {
    if (!typingEl) return;
    const current = phrases[phraseIdx];

    if (!isDeleting) {
        typingEl.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
            isDeleting = true;
            setTimeout(typeLoop, 1800);
            return;
        }
    } else {
        typingEl.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
            isDeleting = false;
            phraseIdx  = (phraseIdx + 1) % phrases.length;
        }
    }
    setTimeout(typeLoop, isDeleting ? 40 : 70);
}

setTimeout(typeLoop, 1000);

// ========== COUNTER ANIMATION ==========
function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1200;
    const step     = Math.ceil(target / (duration / 16));
    let current    = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            el.textContent = target + suffix;
            clearInterval(timer);
        } else {
            el.textContent = current + suffix;
        }
    }, 16);
}

// ========== TILT EFFECT ==========
const tiltCard = document.getElementById('tiltCard');
if (tiltCard) {
    tiltCard.addEventListener('mousemove', (e) => {
        const rect   = tiltCard.getBoundingClientRect();
        const x      = e.clientX - rect.left;
        const y      = e.clientY - rect.top;
        const cx     = rect.width  / 2;
        const cy     = rect.height / 2;
        const rotateX = ((y - cy) / cy) * -10;
        const rotateY = ((x - cx) / cx) *  10;
        tiltCard.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });

    tiltCard.addEventListener('mouseleave', () => {
        tiltCard.style.transform = '';
    });
}

// ========== SCROLL REVEAL + STAGGER + COUNTER TRIGGER ==========
const fadeElements = document.querySelectorAll('.fade-up');
const headings     = document.querySelectorAll('.section-heading');
let countersDone   = false;

function checkFade() {
    const wh = window.innerHeight;

    fadeElements.forEach((el, i) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < wh - 60) {
            // stagger delay based on sibling index
            const siblings = el.parentElement.querySelectorAll('.fade-up');
            let idx = 0;
            siblings.forEach((s, si) => { if (s === el) idx = si; });
            setTimeout(() => el.classList.add('appear'), idx * 80);
        }
    });

    // Section heading underline
    headings.forEach(h => {
        const rect = h.getBoundingClientRect();
        if (rect.top < wh - 40) h.classList.add('appeared');
    });

    // Counter trigger
    if (!countersDone) {
        const cardEl = document.querySelector('.hero-id-card');
        if (cardEl) {
            const rect = cardEl.getBoundingClientRect();
            if (rect.top < wh) {
                document.querySelectorAll('.counter').forEach(animateCounter);
                countersDone = true;
            }
        }
    }
}

window.addEventListener('scroll', checkFade);
window.addEventListener('load', checkFade);
setTimeout(checkFade, 100);

// ========== MOBILE MENU TOGGLE ==========
const menuToggle = document.getElementById('menuToggle');
const navLinks   = document.getElementById('navLinks');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => navLinks.classList.remove('active'));
    });
}

// ========== FORM KONTAK ==========
const form        = document.getElementById('contactForm');
const feedbackDiv = document.getElementById('formFeedback');

function showFeedback(message, type, duration = 3000) {
    feedbackDiv.textContent = message;
    feedbackDiv.className   = `alert-message alert-${type}`;
    setTimeout(() => {
        feedbackDiv.style.display = 'none';
        feedbackDiv.className     = 'alert-message';
    }, duration);
}

if (form && feedbackDiv) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name    = document.getElementById('name').value.trim();
        const email   = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        if (!name || !email || !message) {
            showFeedback('⚠️ Semua bidang harus diisi!', 'error', 2500);
            return;
        }
        if (!email.includes('@') || !email.includes('.')) {
            showFeedback('📧 Masukkan email yang valid.', 'error', 2500);
            return;
        }
        showFeedback(`✅ Terima kasih ${name}, pesan Anda terkirim!`, 'success', 4000);
        form.reset();
    });
}

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ========== NAVBAR SCROLL SHADOW ==========
const navbar = document.querySelector('.navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        navbar.style.boxShadow = window.scrollY > 50
            ? '0 8px 30px rgba(0,0,0,0.12)'
            : 'none';
    });
}
