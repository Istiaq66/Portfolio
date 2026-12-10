const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 768px)').matches;

// Loading Screen
function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}
window.addEventListener('load', () => setTimeout(hideLoading, 300));
// Safety net: never keep visitors waiting on a slow third-party resource
setTimeout(hideLoading, 4000);

// Mobile Menu Toggle
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const isOpen = mobileMenu.classList.toggle('active');
    document.querySelector('.mobile-menu-btn').setAttribute('aria-expanded', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);
}
// Wired here instead of inline onclick="" so the Content-Security-Policy can forbid inline scripts
document.querySelectorAll('.mobile-menu-btn, .mobile-menu-close, .mobile-menu-links a')
    .forEach(el => el.addEventListener('click', toggleMobileMenu));

// Custom Cursor (mouse/trackpad devices only)
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    const cursor = document.getElementById('cursor');
    const cursorFollower = document.getElementById('cursor-follower');
    let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
        cursor.style.display = 'block';
        cursorFollower.style.display = 'block';
    });

    // Follower eases towards the pointer
    (function followCursor() {
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;
        cursorFollower.style.left = followerX + 'px';
        cursorFollower.style.top = followerY + 'px';
        requestAnimationFrame(followCursor);
    })();

    // Cursor hover effects
    const hoverElements = document.querySelectorAll('a, button, .btn, .project-card, .skill-card, .timeline-content, .career-stat-item');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'scale(2)';
            cursor.style.background = '#10b981';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = '';
            cursor.style.background = '';
        });
    });
}

// Particle System
const MAX_PARTICLES = isMobile ? 15 : 40;

function createParticle() {
    const container = document.getElementById('particles');
    if (document.hidden || container.childElementCount >= MAX_PARTICLES) return;

    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * window.innerWidth + 'px';
    particle.style.animationDuration = (Math.random() * 15 + 8) + 's';
    particle.style.animationDelay = Math.random() * 5 + 's';

    // Random particle colors
    const colors = ['#06b6d4', '#6366f1', '#8b5cf6', '#10b981'];
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];

    container.appendChild(particle);

    setTimeout(() => particle.remove(), 25000);
}

if (!prefersReducedMotion) {
    setInterval(createParticle, isMobile ? 1200 : 700);
}

// Scroll Animations
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);

            // Special animations for timeline items
            if (entry.target.classList.contains('timeline-item') && !prefersReducedMotion) {
                setTimeout(() => {
                    entry.target.style.transform = 'scale(1.02)';
                    setTimeout(() => {
                        entry.target.style.transform = '';
                    }, 300);
                }, 200);
            }
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right').forEach(el => {
    observer.observe(el);
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        const target = href.length > 1 && document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });
        }
    });
});

// Navbar scroll effect + hero parallax
const nav = document.querySelector('nav');
const heroSection = document.querySelector('.hero');
let ticking = false;

function updateOnScroll() {
    const scrolled = window.scrollY;
    nav.classList.toggle('scrolled', scrolled > 100);

    if (!prefersReducedMotion && scrolled < window.innerHeight) {
        heroSection.style.transform = `translateY(${scrolled * 0.1}px)`;
    }

    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateOnScroll);
        ticking = true;
    }
}, { passive: true });

// Highlight the nav link of the section in view
const navLinks = document.querySelectorAll('.nav-links a');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
            });
        }
    });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('section[id]').forEach(section => sectionObserver.observe(section));

// Modern notification system
function showNotification(message, type = 'info') {
    const backgrounds = {
        success: 'linear-gradient(45deg, #10b981, #06b6d4)',
        error: 'linear-gradient(45deg, #ef4444, #f97316)',
        info: 'linear-gradient(45deg, #6366f1, #8b5cf6)'
    };
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.setAttribute('role', type === 'error' ? 'alert' : 'status');
    notification.textContent = message;

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        left: auto;
        max-width: calc(100vw - 40px);
        padding: 1rem 1.5rem;
        background: ${backgrounds[type] || backgrounds.info};
        color: white;
        border-radius: 10px;
        font-weight: 600;
        z-index: 10002;
        transform: translateX(calc(100% + 40px));
        transition: all 0.3s ease;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(calc(100% + 40px))';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Contact Form Submission

(function loadEmailJS() {
    const script = document.createElement('script');
    // Exact version + Subresource Integrity: a changed or tampered CDN file is refused, not run
    script.src = "https://cdn.jsdelivr.net/npm/emailjs-com@3.2.0/dist/email.min.js";
    script.integrity = "sha384-91xU8aqqhiXDWyGdT9UafmQiFFtK+Utp9IXVnNe5jYTL+8mM2WowIPQT3GWFJUdY";
    script.crossOrigin = "anonymous";
    script.onload = () => {
        // Initialize EmailJS after SDK is loaded
        emailjs.init("esldnNNnjd2oMImcZ");
    };
    script.onerror = () => {
        console.error("Failed to load EmailJS SDK");
    };
    document.head.appendChild(script);
})();


document.getElementById('contact-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    // Get form data
    const formData = new FormData(this);
    const name = formData.get('user_name');
    const userEmail = formData.get('user_email');
    const subject = formData.get('user_subject');

    // Honeypot: people never see this field, spam bots fill it. Pretend success, send nothing.
    if (formData.get('website')) {
        showNotification('Thank you for your message! I\'ll get back to you soon. 🚀', 'success');
        this.reset();
        return;
    }

    // Simple validation
    if (!name || !userEmail || !subject) {
        showNotification('Please fill in all required fields!', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
        showNotification('Please enter a valid email address!', 'error');
        return;
    }

    if (typeof emailjs === 'undefined') {
        showNotification('Email service is still loading. Please try again in a moment.', 'error');
        return;
    }

    // Show loading state
    const submitBtn = this.querySelector('.form-submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending... 📤';
    submitBtn.disabled = true;

    try {
        // ✅ Send email using EmailJS
        await emailjs.sendForm('service_zuc9me4', 'template_cpjtf1i', this);

        // Success message
        showNotification('Thank you for your message! I\'ll get back to you soon. 🚀', 'success');
        this.reset();
        this.querySelectorAll('.form-input, .form-textarea').forEach(field => {
            field.style.borderColor = '';
        });
    } catch (error) {
        console.error('EmailJS Error:', error);
        showNotification('Oops! Something went wrong. Please try again later. 😞', 'error');
    } finally {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Timeline Interactive Effects
document.querySelectorAll('.timeline-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
        const content = item.querySelector('.timeline-content');
        const marker = item.querySelector('.timeline-marker');

        if (!item.classList.contains('current')) {
            marker.style.transform = 'scale(1.1)';
            marker.style.boxShadow = '0 10px 30px rgba(6, 182, 212, 0.4)';
        }

        // Add subtle glow effect
        content.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.2), 0 0 20px rgba(6, 182, 212, 0.1)';
    });

    item.addEventListener('mouseleave', () => {
        const content = item.querySelector('.timeline-content');
        const marker = item.querySelector('.timeline-marker');

        if (!item.classList.contains('current')) {
            marker.style.transform = '';
            marker.style.boxShadow = '';
        }

        content.style.boxShadow = '';
    });
});

// Years of experience, worked out from the Career Journey dates ("Dec 2023 - Mar 2024", "Dec 2024 - Present").
// Overlapping roles count once, and the gap between jobs doesn't count.
// Runs before the counter animation below, which reads the number from the text.
(function setExperienceYears() {
    const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const now = new Date();
    const toIndex = (text) => {
        if (/present/i.test(text)) return now.getFullYear() * 12 + now.getMonth();
        const match = text.trim().match(/^([a-z]{3})[a-z]*\s+(\d{4})$/i);
        const month = match && MONTHS.indexOf(match[1].toLowerCase());
        return match && month >= 0 ? Number(match[2]) * 12 + month : null;
    };

    const workedMonths = new Set();
    document.querySelectorAll('.timeline-date').forEach(el => {
        const [from, to] = el.textContent.split(/\s+[-–]\s+/).map(toIndex);
        if (from == null || to == null) return;
        for (let m = from; m <= to; m++) workedMonths.add(m);
    });

    const years = Math.floor(workedMonths.size / 12);
    if (years < 1) return; // keep the number written in the HTML
    document.querySelectorAll('[data-stat="experience-years"]').forEach(el => {
        el.textContent = `${years}+`;
    });
})();

// Animate stats on scroll
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.career-stat-number, .hero-stat-number');
            statNumbers.forEach(stat => {
                const finalValue = stat.textContent;
                const hasPlus = finalValue.includes('+');
                const hasPercent = finalValue.includes('%');
                const numValue = parseInt(finalValue.replace(/[^\d]/g, ''));

                if (!isNaN(numValue) && !stat.dataset.animated) {
                    stat.dataset.animated = 'true';
                    animateCounter(stat, 0, numValue, prefersReducedMotion ? 0 : 1500, hasPlus, hasPercent);
                }
            });
        }
    });
});

document.querySelectorAll('.career-stats, .hero-stats').forEach(stats => {
    statsObserver.observe(stats);
});

function animateCounter(element, start, end, duration, hasPlus = false, hasPercent = false) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = duration ? Math.min((timestamp - startTimestamp) / duration, 1) : 1;

        // Easing function for smoother animation
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(easeOutCubic * (end - start) + start);

        let displayValue = value.toString();
        if (hasPlus) displayValue += '+';
        if (hasPercent) displayValue += '%';

        element.textContent = displayValue;

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Project screenshots: scrub on the card, then a full-screen viewer
// that grows out of the card image and flies back into it on close.
const lightbox = document.getElementById('lightbox');
const lbTrack = lightbox.querySelector('.lightbox-track');
const lbThumbs = lightbox.querySelector('.lightbox-thumbs');
const lbCaption = lightbox.querySelector('.lightbox-caption');
const lbCounter = lightbox.querySelector('.lightbox-counter');
const lbTitle = lightbox.querySelector('.lightbox-title');
const lbPrev = lightbox.querySelector('.lightbox-prev');
const lbNext = lightbox.querySelector('.lightbox-next');
const FLY = { duration: 460, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)' };

let lbSource = null;   // the card's .project-shots button
let lbImages = [];     // the card's <img> elements, in order
let lbSlides = [];     // the <img> elements inside the viewer
let lbIndex = 0;
let lbClosing = false;
let lastFocused = null;

// Card: moving the mouse across a wide card scrubs through its screens
document.querySelectorAll('.project-shots--web').forEach(shots => {
    const images = [...shots.querySelectorAll('img')];
    if (images.length < 2) return;
    shots.classList.add('is-scrubbable');
    const bar = document.createElement('span');
    bar.className = 'project-shots-segments';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(...images.map(() => document.createElement('span')));
    shots.append(bar);

    const show = (i) => {
        shots.dataset.active = i;
        images.forEach((img, n) => img.classList.toggle('is-active', n === i));
        [...bar.children].forEach((seg, n) => seg.classList.toggle('is-active', n === i));
    };
    show(0);
    shots.showShot = show; // the viewer calls this on close, so the card shows the screen you were on
    shots.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = shots.getBoundingClientRect();
        const i = Math.min(images.length - 1, Math.floor((e.clientX - rect.left) / rect.width * images.length));
        if (String(i) !== shots.dataset.active) show(i);
    });
    shots.addEventListener('pointerleave', () => show(0));
});

// The card image a slide belongs to, if it's showing on the card right now
function visibleCardImage(index) {
    const img = lbImages[index];
    if (!img || !lbSource) return null;
    if (getComputedStyle(img).display === 'none') return null;
    if (lbSource.classList.contains('is-scrubbable') && !img.classList.contains('is-active')) return null;
    const rect = img.getBoundingClientRect();
    const inView = rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0;
    return inView ? img : null;
}

// Animate `el` from the rect of `from` to where it sits now (or back again)
function fly(el, from, reverse = false) {
    const a = from.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    const start = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
    const frames = [{ transform: start, borderRadius: '14px' }, { transform: 'none' }];
    return el.animate(reverse ? frames.reverse() : frames, { ...FLY, fill: reverse ? 'forwards' : 'none' });
}

function updateLightbox() {
    const total = lbSlides.length;
    lbCounter.textContent = `${lbIndex + 1} / ${total}`;
    lbCaption.textContent = lbImages[lbIndex]?.alt || '';
    lbPrev.disabled = lbIndex === 0;
    lbNext.disabled = lbIndex === total - 1;
    [...lbThumbs.children].forEach((thumb, n) => {
        const active = n === lbIndex;
        thumb.classList.toggle('is-active', active);
        thumb.setAttribute('aria-current', active ? 'true' : 'false');
        if (active) thumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
}

// Size every screenshot to fit its slide. Explicit sizes keep it steady when the
// full-resolution image replaces the thumbnail, and give the fly animation a real target.
function layoutSlides() {
    lbSlides.forEach(img => {
        const slide = img.parentElement;
        const style = getComputedStyle(slide);
        const boxW = slide.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const boxH = slide.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const ratio = img.width / img.height || 16 / 9;
        const w = Math.min(boxW, boxH * ratio);
        img.style.width = `${Math.round(w)}px`;
        img.style.height = `${Math.round(w / ratio)}px`;
    });
}

function goTo(index, smooth = !prefersReducedMotion) {
    lbIndex = Math.max(0, Math.min(lbSlides.length - 1, index));
    lbTrack.scrollTo({ left: lbIndex * lbTrack.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    updateLightbox();
}

function buildLightbox() {
    lbTrack.replaceChildren();
    lbThumbs.replaceChildren();
    lbSlides = lbImages.map((img, n) => {
        const slide = document.createElement('figure');
        slide.className = 'lightbox-slide';
        const full = document.createElement('img');
        // Same size attributes as the card image, so the layout is known before it loads
        full.width = img.naturalWidth || img.width;
        full.height = img.naturalHeight || img.height;
        full.alt = img.alt;
        full.decoding = 'async';
        // Show the card's thumbnail straight away, then swap in the full image once it's ready
        full.src = img.currentSrc || img.src;
        if (img.dataset.full) {
            const hi = new Image();
            hi.onload = () => { full.src = hi.src; };
            hi.src = img.dataset.full;
        }
        slide.append(full);
        lbTrack.append(slide);

        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = 'lightbox-thumb';
        thumb.setAttribute('aria-label', `Screenshot ${n + 1}: ${img.alt}`);
        const t = document.createElement('img');
        t.src = img.currentSrc || img.src;
        t.alt = '';
        thumb.append(t);
        thumb.addEventListener('click', () => goTo(n));
        lbThumbs.append(thumb);
        return full;
    });
    lightbox.classList.toggle('is-single', lbSlides.length < 2);
}

function openLightbox(shots, index = 0) {
    lbSource = shots;
    lbImages = [...shots.querySelectorAll('img')];
    lbIndex = index;
    lbClosing = false;
    lastFocused = document.activeElement;

    const tint = getComputedStyle(shots).getPropertyValue('--shots-bg').trim();
    lightbox.style.setProperty('--lb-tint', tint || '#8b5cf6');
    lbTitle.textContent = shots.closest('.project-card')?.querySelector('.project-title')?.textContent || '';
    buildLightbox();

    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    layoutSlides();
    goTo(index, false);
    requestAnimationFrame(() => lightbox.classList.add('open'));
    lightbox.querySelector('.lightbox-close').focus({ preventScroll: true });

    const from = visibleCardImage(index);
    if (from && !prefersReducedMotion) {
        from.classList.add('is-flying');
        const anim = fly(lbSlides[index], from);
        const done = () => from.classList.remove('is-flying');
        if (anim) anim.onfinish = anim.oncancel = done; else done();
    }
}

function closeLightbox() {
    if (lbClosing || lightbox.hidden) return;
    lbClosing = true;
    const slide = lbSlides[lbIndex];
    lbSource?.showShot?.(lbIndex);
    const to = visibleCardImage(lbIndex);
    lightbox.classList.remove('open');
    document.body.classList.remove('no-scroll');

    const finish = () => {
        lightbox.hidden = true;
        lightbox.classList.remove('is-dragging');
        lightbox.style.removeProperty('--lb-drag');
        lbImages.forEach(img => img.classList.remove('is-flying'));
        lbTrack.replaceChildren();
        lbThumbs.replaceChildren();
        if (lastFocused) lastFocused.focus({ preventScroll: true });
    };

    if (prefersReducedMotion || !slide) return setTimeout(finish, 200);
    if (to) {
        to.classList.add('is-flying');
        slide.style.transform = '';
        const anim = fly(slide, to, true);
        if (anim) { anim.onfinish = finish; return; }
    }
    slide.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.92)' }], { duration: 220, fill: 'forwards' })
        .onfinish = finish;
}

document.querySelectorAll('.project-shots').forEach(shots => {
    shots.addEventListener('click', (e) => {
        const images = [...shots.querySelectorAll('img')];
        const active = Number(shots.dataset.active);
        const clicked = images.indexOf(e.target);
        openLightbox(shots, Number.isInteger(active) ? active : Math.max(0, clicked));
    });
});

lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => goTo(lbIndex - 1));
lbNext.addEventListener('click', () => goTo(lbIndex + 1));
// Click the empty space around a screenshot to close
lightbox.addEventListener('click', (e) => {
    if (e.target.classList.contains('lightbox-slide') || e.target === lightbox) closeLightbox();
});

// Native swipe: the track scroll-snaps, so just follow where it lands
let scrollTimer = null;
lbTrack.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
        const i = Math.round(lbTrack.scrollLeft / lbTrack.clientWidth);
        if (i !== lbIndex && !lbClosing) { lbIndex = i; updateLightbox(); }
    }, 60);
}, { passive: true });
window.addEventListener('resize', () => {
    if (lightbox.hidden) return;
    layoutSlides();
    goTo(lbIndex, false);
});

// Phones: drag a screenshot down to close it
let drag = null;
lbTrack.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0, vertical: null };
}, { passive: true });
lbTrack.addEventListener('touchmove', (e) => {
    if (!drag) return;
    const dx = e.touches[0].clientX - drag.x;
    drag.dy = e.touches[0].clientY - drag.y;
    if (drag.vertical === null && Math.hypot(dx, drag.dy) > 10) drag.vertical = Math.abs(drag.dy) > Math.abs(dx);
    if (!drag.vertical) return;
    const dy = Math.max(0, drag.dy);
    lightbox.classList.add('is-dragging');
    lightbox.style.setProperty('--lb-drag', Math.min(dy / 300, 1));
    lbSlides[lbIndex].style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy / 1500, 0.15)})`;
}, { passive: true });
lbTrack.addEventListener('touchend', () => {
    if (!drag) return;
    const shouldClose = drag.vertical && drag.dy > 110;
    drag = null;
    lightbox.classList.remove('is-dragging');
    if (shouldClose) return closeLightbox();
    lightbox.style.removeProperty('--lb-drag');
    lbSlides[lbIndex].style.transform = '';
});

// Keyboard Navigation
document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') goTo(lbIndex + 1);
        if (e.key === 'ArrowLeft') goTo(lbIndex - 1);
        if (e.key === 'Home') goTo(0);
        if (e.key === 'End') goTo(lbSlides.length - 1);
        if (e.key === 'Tab') {
            // keep focus inside the viewer while it's open
            const focusable = [...lightbox.querySelectorAll('button:not([disabled])')]
                .filter(el => el.offsetParent !== null);
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
    }
    if (e.key === 'Escape') {
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu.classList.contains('active')) {
            toggleMobileMenu();
        }
    }
});

// Resume Download
document.getElementById('resume-download').addEventListener('click', () => {
    showNotification('Resume download started! 📄✨', 'success');

    // Optional: Analytics event
    if (typeof gtag !== 'undefined') {
        gtag('event', 'download', {
            'event_category': 'Resume',
            'event_label': 'Istiaq Ahmed Resume'
        });
    }
});

// Add contact form validation feedback
document.querySelectorAll('.form-input, .form-textarea').forEach(input => {
    input.addEventListener('blur', function () {
        validateField(this);
    });

    input.addEventListener('input', function () {
        if (this.classList.contains('error')) {
            validateField(this);
        }
    });
});

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;

    // Remove previous error styling
    field.classList.remove('error');
    field.style.borderColor = '';

    if (field.hasAttribute('required') && !value) {
        isValid = false;
    } else if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        isValid = emailRegex.test(value);
    }

    if (!isValid) {
        field.classList.add('error');
        field.style.borderColor = '#ef4444';
    } else if (value) {
        field.style.borderColor = '#10b981';
    }

    return isValid;
}

// Hero Typing Effect
const typed = document.querySelector('.typed');
if (typed && !prefersReducedMotion) {
    const words = typed.dataset.words.split('|');
    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;
    typed.textContent = words[0];

    function typeTick() {
        const word = words[wordIndex];
        charIndex += deleting ? -1 : 1;
        typed.textContent = word.slice(0, charIndex);

        let delay = deleting ? 45 : 90;
        if (!deleting && charIndex === word.length) {
            deleting = true;
            delay = 2000;
        } else if (deleting && charIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            delay = 300;
        }
        setTimeout(typeTick, delay);
    }
    setTimeout(typeTick, 2500);
}

// Hero Phone: cycle through app screens
const phoneScreens = document.querySelectorAll('.hero-phone-screen img');
const phoneDots = document.querySelectorAll('.hero-phone-dots span');
if (phoneScreens.length > 1 && !prefersReducedMotion) {
    let currentScreen = 0;
    setInterval(() => {
        if (document.hidden) return;
        phoneScreens[currentScreen].classList.remove('active');
        phoneDots[currentScreen]?.classList.remove('active');
        currentScreen = (currentScreen + 1) % phoneScreens.length;
        phoneScreens[currentScreen].classList.add('active');
        phoneDots[currentScreen]?.classList.add('active');
    }, 3200);
}

// Tech Marquee: duplicate the logos so the loop is seamless
const techTrack = document.querySelector('.tech-track');
if (techTrack) {
    techTrack.querySelectorAll('.tech-item').forEach(item => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        techTrack.appendChild(clone);
    });
}

// Card Spotlight: glow follows the pointer
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.project-card, .skill-card, .career-stat-item, .timeline-content, .ship-fact, .activity-card, .contact-info-section, .contact-form-section, .resume-card-mini').forEach(card => {
        card.classList.add('spotlight');
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });
}

// Live Coding Activity (Codeforces + GitHub)
// The HTML holds static fallbacks; live values replace them when the APIs answer.
const CACHE_MS = 6 * 60 * 60 * 1000;

async function cached(key, compute) {
    try {
        const entry = JSON.parse(localStorage.getItem(key));
        if (entry && Date.now() - entry.t < CACHE_MS) return entry.v;
    } catch (e) { /* storage unavailable */ }
    const value = await compute();
    try {
        localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
    } catch (e) { /* storage unavailable */ }
    return value;
}

async function getJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url} → ${res.status}`);
    return res.json();
}

function setLiveNumber(id, value) {
    const el = document.getElementById(id);
    if (el && Number.isFinite(value) && value > 0) {
        animateCounter(el, 0, value, prefersReducedMotion ? 0 : 1200);
    }
}

const LANG_COLORS = {
    Dart: '#00B4AB', JavaScript: '#f1e05a', TypeScript: '#3178c6', Java: '#b07219', Kotlin: '#A97BFF',
    Python: '#3572A5', PHP: '#4F5D95', 'C++': '#f34b7d', HTML: '#e34c26', CSS: '#563d7c'
};

function timeAgo(date) {
    const days = Math.round((Date.now() - new Date(date)) / 86400000);
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    if (days < 30) return rtf.format(-days, 'day');
    if (days < 365) return rtf.format(-Math.round(days / 30), 'month');
    return rtf.format(-Math.round(days / 365), 'year');
}

// The repo list is curated in the HTML; live data adds update times and sorts by latest push
function renderRepos(repos) {
    const list = document.getElementById('repo-list');
    if (!list) return;
    const items = [...list.querySelectorAll('.repo-item[data-repo]')];
    items.forEach(item => {
        const repo = repos[item.dataset.repo];
        if (!repo) return;
        item.dataset.pushed = repo.pushed;
        item.querySelector('.repo-updated').textContent = ` · updated ${timeAgo(repo.pushed)}`;
        if (repo.language) {
            const meta = item.querySelector('.repo-meta');
            meta.firstElementChild.style.setProperty('--lang', LANG_COLORS[repo.language] || '#8b5cf6');
            meta.childNodes[1].textContent = repo.language;
        }
    });
    items.sort((a, b) => (b.dataset.pushed || '').localeCompare(a.dataset.pushed || ''));
    list.append(...items);
}

function loadLiveActivity() {
    cached('cf-C191051', async () => {
        const [status, rating] = await Promise.all([
            getJSON('https://codeforces.com/api/user.status?handle=C191051'),
            getJSON('https://codeforces.com/api/user.rating?handle=C191051')
        ]);
        const solved = new Set(status.result
            .filter(s => s.verdict === 'OK')
            .map(s => `${s.problem.contestId}-${s.problem.index}`));
        return { solved: solved.size, contests: rating.result.length };
    }).then(cf => {
        setLiveNumber('cf-solved', cf.solved);
        setLiveNumber('cf-contests', cf.contests);
    }).catch(err => console.warn('Codeforces stats unavailable:', err));

    cached('gh-repos', async () => {
        const repos = await getJSON('https://api.github.com/users/Istiaq66/repos?per_page=100');
        return Object.fromEntries(repos.map(r => [r.name, { language: r.language, pushed: r.pushed_at }]));
    }).then(renderRepos).catch(err => console.warn('GitHub repos unavailable:', err));
}

function loadReleaseCount() {
    cached('gh-releases', async () => {
        const lists = await Promise.all(['subhwarrior', 'hex_stack_sort'].map(repo =>
            getJSON(`https://api.github.com/repos/Istiaq66/${repo}/releases?per_page=100`)));
        return lists.reduce((total, list) => total + list.length, 0);
    }).then(count => setLiveNumber('release-count', count))
        .catch(err => console.warn('Release count unavailable:', err));
}

// Only fetch when the visitor gets near those sections
function whenNear(selector, callback) {
    const target = document.querySelector(selector);
    if (!target) return;
    const nearObserver = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
            nearObserver.disconnect();
            callback();
        }
    }, { rootMargin: '600px 0px' });
    nearObserver.observe(target);
}

whenNear('#shipping', loadReleaseCount);
whenNear('#activity', loadLiveActivity);

// Footer year
document.getElementById('footer-year').textContent = new Date().getFullYear();
