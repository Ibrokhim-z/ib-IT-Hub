/* =========================================
   ITHUB Landing Page — JavaScript
   GSAP, ScrollTrigger, Swiper, Parallax, 
   Counter Animations, Form Validation
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ========================
    // CUSTOM CURSOR
    // ========================
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    let mouseX = 0, mouseY = 0;
    let ballX = 0, ballY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instant position for the dot
        gsap.to(cursor, {
            x: mouseX,
            y: mouseY,
            duration: 0.1
        });
    });

    // Smoother lerp for the follower
    gsap.ticker.add(() => {
        const speed = 0.15;
        ballX += (mouseX - ballX) * speed;
        ballY += (mouseY - ballY) * speed;

        gsap.set(follower, {
            x: ballX - 20, // center it
            y: ballY - 20
        });
    });

    // ========================
    // PRELOADER
    // ========================
    const preloader = document.getElementById('preloader');
    const statusText = document.querySelector('.preloader-status');
    const statusMessages = [
        'Инициализация систем...',
        'Аналитика данных...',
        'Загрузка ИИ-модулей...',
        'Синхронизация процессов...'
    ];

    let msgIndex = 0;
    const msgInterval = setInterval(() => {
        if (statusText) {
            statusText.textContent = statusMessages[msgIndex];
            msgIndex = (msgIndex + 1) % statusMessages.length;
        }
    }, 600);

    window.addEventListener('load', () => {
        setTimeout(() => {
            clearInterval(msgInterval);
            if (statusText) statusText.textContent = 'System Online';

            const tl = gsap.timeline();
            tl.to('.preloader-inner', { opacity: 0, y: -20, duration: 0.5 })
                .to(preloader, {
                    clipPath: 'circle(0% at 50% 50%)',
                    duration: 1.2,
                    ease: 'expo.inOut'
                })
                .set(preloader, { visibility: 'hidden' });

            document.body.style.overflow = '';
            initAnimations();
        }, 2200);
    });

    // ========================
    // NAVBAR
    // ========================
    const navbar = document.getElementById('navbar');
    const navBurger = document.getElementById('navBurger');
    const mobileMenu = document.getElementById('mobileMenu');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const st = window.scrollY;

        // Add/remove scrolled class
        if (st > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = st;
    }, { passive: true });

    // Burger menu toggle
    navBurger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.contains('open');
        navBurger.classList.toggle('active');
        mobileMenu.classList.toggle('open');
        navBurger.setAttribute('aria-expanded', !isOpen);
        document.body.style.overflow = isOpen ? '' : 'hidden';
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-menu-links a').forEach(link => {
        link.addEventListener('click', () => {
            navBurger.classList.remove('active');
            mobileMenu.classList.remove('open');
            navBurger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });

    // Smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const offset = navbar.offsetHeight + 20;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ========================
    // INTERACTIVE CANVAS PARTICLES
    // ========================
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let W, H;
        const particles = [];
        const PARTICLE_COUNT = window.innerWidth < 768 ? 80 : 200;
        const CONNECT_DIST = 150;
        const MOUSE_RADIUS = 150;
        let mouse = { x: -999, y: -999 };

        function resizeCanvas() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        document.addEventListener('mousemove', e => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        class Particle {
            constructor() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = (Math.random() - 0.5) * 0.6;
                this.radius = Math.random() * 3 + 1;
                this.baseAlpha = Math.random() * 0.4 + 0.1;
            }
            update() {
                // Cursor repulsion
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < MOUSE_RADIUS && dist > 0) {
                    const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
                    this.vx += (dx / dist) * force * 1.5;
                    this.vy += (dy / dist) * force * 1.5;
                }

                // Friction
                this.vx *= 0.97;
                this.vy *= 0.97;

                this.x += this.vx;
                this.y += this.vy;

                // Wrap edges
                if (this.x < 0) this.x = W;
                if (this.x > W) this.x = 0;
                if (this.y < 0) this.y = H;
                if (this.y > H) this.y = 0;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 128, 255, ${this.baseAlpha})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < CONNECT_DIST) {
                        const alpha = (1 - dist / CONNECT_DIST) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(0, 128, 255, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => { p.update(); p.draw(); });
            drawConnections();
            requestAnimationFrame(animateParticles);
        }
        animateParticles();
    }

    // ========================
    // 3D SHAPES MOUSE PARALLAX
    // ========================
    document.addEventListener('mousemove', e => {
        const mx = (e.clientX / window.innerWidth - 0.5) * 2;
        const my = (e.clientY / window.innerHeight - 0.5) * 2;
        document.querySelectorAll('.float-shape').forEach((shape, i) => {
            const depth = (i + 1) * 12;
            shape.style.translate = `${mx * depth}px ${my * depth}px`;
        });
    });

    // ========================
    // GSAP ANIMATIONS
    // ========================
    function initAnimations() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            // Fallback: show all elements
            document.querySelectorAll('[data-animate]').forEach(el => {
                el.classList.add('animated');
            });
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        // Hero entrance animation
        const heroTimeline = gsap.timeline({ delay: 0.3 });

        heroTimeline
            .to('.hero-badge', {
                opacity: 1, y: 0, duration: 0.7, ease: 'power3.out'
            })
            .to('.hero-title', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            }, '-=0.4')
            .to('.hero-subtitle', {
                opacity: 1, y: 0, duration: 0.7, ease: 'power3.out'
            }, '-=0.4')
            .to('.hero-actions', {
                opacity: 1, y: 0, duration: 0.7, ease: 'power3.out'
            }, '-=0.4')
            .to('.hero-stats-row', {
                opacity: 1, y: 0, duration: 0.7, ease: 'power3.out'
            }, '-=0.3')
            .to('.scroll-indicator', {
                opacity: 1, duration: 0.6, ease: 'power2.out'
            }, '-=0.2');

        // Set initial states
        gsap.set('.scroll-indicator', { opacity: 0 });

        // Scroll-triggered animations for all [data-animate] elements
        document.querySelectorAll('[data-animate]').forEach(el => {
            // Skip hero elements (handled by timeline)
            if (el.closest('.hero')) return;

            const delay = parseFloat(el.dataset.delay) || 0;

            gsap.fromTo(el,
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay: delay,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });

        // ========================
        // MASSIVE 3D & PARALLAX SCROLL
        // ========================

        // Hero Parallax (Extreme)
        document.querySelectorAll('.parallax-shape').forEach(shape => {
            const speed = (parseFloat(shape.dataset.parallax) || 0.1) * 600;
            gsap.to(shape, {
                y: speed,
                rotation: 90,
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });

        gsap.to('.hero-bg-text', {
            x: '-20%',
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.5
            }
        });

        // Section Background Text Parallax
        document.querySelectorAll('.section-bg-text').forEach(text => {
            const speed = (parseFloat(text.dataset.parallax) || 0.1) * 800;
            gsap.to(text, {
                x: speed,
                scrollTrigger: {
                    trigger: text.parentElement,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });

        // 3D Perspective Entrance for Sections
        document.querySelectorAll('.section').forEach((section, i) => {
            if (section.id === 'hero') return;

            const container = section.querySelector('.container');
            if (!container) return;

            gsap.from(container, {
                rotationX: 25,
                rotationY: i % 2 === 0 ? 10 : -10,
                z: -500,
                opacity: 0,
                transformPerspective: 2000,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 85%',
                    end: 'top 30%',
                    scrub: 1,
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Mouse orientation parallax (Extreme 3D)
        window.addEventListener('mousemove', (e) => {
            const x = (e.clientX - window.innerWidth / 2) / 30;
            const y = (e.clientY - window.innerHeight / 2) / 30;

            gsap.to('.hero-title', {
                rotateY: x * 0.7,
                rotateX: -y * 0.7,
                x: x * 2,
                y: y * 2,
                duration: 1.2,
                ease: 'power2.out'
            });
            gsap.to('.hero-stats-row', { x: -x * 2, y: -y * 2, duration: 1.5 });
        });

        // Animate particles
        document.querySelectorAll('.particle').forEach(p => {
            gsap.to(p, {
                y: `random(-80, 80)`,
                x: `random(-40, 40)`,
                duration: `random(4, 8)`,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: `random(0, 3)`
            });
        });

        // Direction cards stagger
        ScrollTrigger.batch('.direction-card', {
            onEnter: (elements) => {
                gsap.fromTo(elements,
                    { opacity: 0, y: 50, scale: 0.95 },
                    {
                        opacity: 1, y: 0, scale: 1,
                        duration: 0.7,
                        stagger: 0.1,
                        ease: 'power3.out'
                    }
                );
            },
            start: 'top 85%',
            once: true
        });

        // Gallery parallax
        gsap.to('.gallery-track', {
            x: -100,
            scrollTrigger: {
                trigger: '.gallery',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2
            }
        });

        // About tabs interaction
        function initAboutTabs() {
            const tabs = document.querySelectorAll('.about-tab');
            const cards = document.querySelectorAll('.about-deck-card');

            if (!tabs.length || !cards.length) return;

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    const index = tab.dataset.index;

                    // Update tabs
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');

                    // Update cards with animation
                    const currentCard = document.querySelector('.about-deck-card.active');
                    const nextCard = document.querySelector(`.about-deck-card[data-deck-index="${index}"]`);

                    if (currentCard === nextCard) return;

                    // GSAP Transition
                    const tl = gsap.timeline();

                    tl.to(currentCard, {
                        opacity: 0,
                        y: -20,
                        scale: 0.95,
                        duration: 0.4,
                        ease: 'power2.in',
                        onComplete: () => {
                            currentCard.classList.remove('active');
                            nextCard.classList.add('active');
                        }
                    })
                        .fromTo(nextCard,
                            { opacity: 0, y: 20, scale: 0.95 },
                            {
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                duration: 0.6,
                                ease: 'power3.out'
                            }
                        );
                });
            });
        }
        initAboutTabs();

        // About cards reveal animation
        ScrollTrigger.batch('.about-card', {
            onEnter: (elements) => {
                gsap.fromTo(elements,
                    { opacity: 0, y: 40 },
                    {
                        opacity: 1, y: 0,
                        duration: 0.6,
                        stagger: 0.12,
                        ease: 'power3.out'
                    }
                );
            },
            start: 'top 85%',
            once: true
        });

    }

    // ========================
    // COUNTER ANIMATION
    // ========================
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-count]');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.count);
                    const duration = 2000;
                    const start = performance.now();

                    function easeOutCubic(t) {
                        return 1 - Math.pow(1 - t, 3);
                    }

                    function update(now) {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);
                        const easedProgress = easeOutCubic(progress);
                        const current = Math.floor(easedProgress * target);
                        el.textContent = current.toLocaleString('ru-RU');

                        if (progress < 1) {
                            requestAnimationFrame(update);
                        } else {
                            el.textContent = target.toLocaleString('ru-RU');
                        }
                    }

                    requestAnimationFrame(update);
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    }
    animateCounters();

    // ========================
    // SWIPER (Reviews)
    // ========================
    function initSwiper() {
        if (typeof Swiper === 'undefined') return;

        const reviewsSwiper = new Swiper('.reviews-swiper', {
            slidesPerView: 1,
            spaceBetween: 24,
            loop: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                prevEl: '.reviews-btn-prev',
                nextEl: '.reviews-btn-next',
            },
            effect: 'fade',
            fadeEffect: {
                crossFade: true,
            },
            speed: 600,
        });
    }

    // Wait for Swiper to be loaded
    if (typeof Swiper !== 'undefined') {
        initSwiper();
    } else {
        window.addEventListener('load', initSwiper);
    }

    // ========================
    // GALLERY DRAG SCROLL
    // ========================
    const galleryScroll = document.querySelector('.gallery-scroll');
    if (galleryScroll) {
        let isDown = false;
        let startX;
        let scrollLeft;

        galleryScroll.addEventListener('mousedown', (e) => {
            isDown = true;
            galleryScroll.style.cursor = 'grabbing';
            startX = e.pageX - galleryScroll.offsetLeft;
            scrollLeft = galleryScroll.scrollLeft;
        });

        galleryScroll.addEventListener('mouseleave', () => {
            isDown = false;
            galleryScroll.style.cursor = 'grab';
        });

        galleryScroll.addEventListener('mouseup', () => {
            isDown = false;
            galleryScroll.style.cursor = 'grab';
        });

        galleryScroll.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - galleryScroll.offsetLeft;
            const walk = (x - startX) * 2;
            galleryScroll.scrollLeft = scrollLeft - walk;
        });
    }

    // ========================
    // FORM VALIDATION
    // ========================
    const form = document.getElementById('applyForm');
    const formName = document.getElementById('formName');
    const formPhone = document.getElementById('formPhone');
    const formDirection = document.getElementById('formDirection');
    const formSuccess = document.getElementById('formSuccess');

    // Phone mask
    if (formPhone) {
        formPhone.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');

            if (value.length > 0) {
                if (value[0] === '8') value = '7' + value.slice(1);
                if (value[0] !== '7') value = '7' + value;
            }

            let formatted = '';
            if (value.length > 0) formatted = '+' + value[0];
            if (value.length > 1) formatted += ' (' + value.substring(1, 4);
            if (value.length >= 4) formatted += ') ';
            if (value.length > 4) formatted += value.substring(4, 7);
            if (value.length > 7) formatted += '-' + value.substring(7, 9);
            if (value.length > 9) formatted += '-' + value.substring(9, 11);

            e.target.value = formatted;
        });
    }

    function showError(input, errorEl) {
        input.classList.add('error');
        if (errorEl) errorEl.classList.add('visible');
    }

    function clearError(input, errorEl) {
        input.classList.remove('error');
        if (errorEl) errorEl.classList.remove('visible');
    }

    // Clear errors on input
    [formName, formPhone, formDirection].forEach(input => {
        if (!input) return;
        input.addEventListener('input', () => {
            const errorEl = input.parentElement.querySelector('.form-error');
            clearError(input, errorEl);
        });
    });

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            // Name validation
            if (!formName.value.trim() || formName.value.trim().length < 2) {
                showError(formName, document.getElementById('nameError'));
                isValid = false;
            }

            // Phone validation
            const phoneDigits = formPhone.value.replace(/\D/g, '');
            if (phoneDigits.length < 11) {
                showError(formPhone, document.getElementById('phoneError'));
                isValid = false;
            }

            // Direction validation
            if (!formDirection.value) {
                showError(formDirection, document.getElementById('directionError'));
                isValid = false;
            }

            if (isValid) {
                // Show success
                formSuccess.classList.add('show');

                // Animate success with GSAP if available
                if (typeof gsap !== 'undefined') {
                    gsap.from(formSuccess.querySelector('svg'), {
                        scale: 0, rotation: -180, duration: 0.6, ease: 'back.out(1.7)', delay: 0.1
                    });
                    gsap.from(formSuccess.querySelector('h3'), {
                        opacity: 0, y: 20, duration: 0.5, delay: 0.3
                    });
                    gsap.from(formSuccess.querySelector('p'), {
                        opacity: 0, y: 20, duration: 0.5, delay: 0.4
                    });
                }

                // Reset form after delay
                setTimeout(() => {
                    form.reset();
                    formSuccess.classList.remove('show');
                }, 4000);
            }
        });
    }

    // ========================
    // ACTIVE NAV LINK ON SCROLL
    // ========================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');

    function setActiveLink() {
        const scrollPos = window.scrollY + 200;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.style.color = '';
                    if (link.getAttribute('href') === '#' + id) {
                        link.style.color = 'var(--text-primary)';
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', setActiveLink, { passive: true });

    // ========================
    // 3D TILT EFFECT FOR CARDS (Enhanced)
    // ========================
    const tiltCards = document.querySelectorAll('.direction-card, .about-card, .stat-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 12 * -1;
            const rotateY = (x - centerX) / 12;

            gsap.to(card, {
                rotationX: rotateX * 2,
                rotationY: rotateY * 2,
                z: 50,
                scale: 1.05,
                duration: 0.4,
                ease: 'power2.out',
                overwrite: true
            });

            const glow = card.querySelector('.direction-card-glow');
            if (glow) {
                gsap.to(glow, {
                    background: `radial-gradient(circle at ${x}px ${y}px, rgba(0,128,255,0.2) 0%, transparent 60%)`,
                    opacity: 1,
                    duration: 0.3
                });
            }
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                z: 0,
                scale: 1,
                duration: 0.8,
                ease: 'elastic.out(1, 0.5)'
            });
            const glow = card.querySelector('.direction-card-glow');
            if (glow) gsap.to(glow, { opacity: 0, duration: 0.5 });
        });
    });

    // ========================
    // MAGNETIC BUTTONS
    // ========================
    document.querySelectorAll('.btn').forEach(btn => {
        btn.classList.add('btn-magnetic');

        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(btn, {
                x: x * 0.35,
                y: y * 0.35,
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: 'elastic.out(1, 0.4)'
            });
        });
    });

    // ========================
    // TEXT SCRAMBLE ON HOVER
    // ========================
    const chars = '!<>-_\/[]{}—=+*^?#_АБВГДЕЖ';

    document.querySelectorAll('.scramble-text').forEach(el => {
        const originalText = el.textContent;
        let interval;

        el.closest('.direction-card')?.addEventListener('mouseenter', () => {
            let iteration = 0;
            clearInterval(interval);

            interval = setInterval(() => {
                el.textContent = originalText
                    .split('')
                    .map((letter, index) => {
                        if (index < iteration) return originalText[index];
                        return chars[Math.floor(Math.random() * chars.length)];
                    })
                    .join('');

                if (iteration >= originalText.length) {
                    clearInterval(interval);
                }

                iteration += 1 / 2;
            }, 30);
        });

        el.closest('.direction-card')?.addEventListener('mouseleave', () => {
            clearInterval(interval);
            el.textContent = originalText;
        });
    });

    // ========================
    // SCROLL VELOCITY BLUR
    // ========================
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let ticking = false;

    window.addEventListener('scroll', () => {
        scrollVelocity = Math.abs(window.scrollY - lastScrollY);
        lastScrollY = window.scrollY;

        if (!ticking) {
            requestAnimationFrame(() => {
                const blur = Math.min(scrollVelocity / 25, 4);
                const skew = Math.min(scrollVelocity / 80, 1.5);

                document.querySelectorAll('.section-bg-text, .hero-bg-text').forEach(el => {
                    el.style.filter = `blur(${blur}px)`;
                    el.style.transform = `translate(-50%, -50%) skewY(${skew}deg)`;
                });

                setTimeout(() => {
                    document.querySelectorAll('.section-bg-text, .hero-bg-text').forEach(el => {
                        el.style.filter = 'blur(0px)';
                        el.style.transform = 'translate(-50%, -50%) skewY(0deg)';
                    });
                }, 150);

                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // ========================
    // AI ROBOT ASSISTANT
    // ========================
    const robotAssistant = document.getElementById('robotAssistant');
    const robotBtn = document.getElementById('robotBtn');
    const robotChat = document.getElementById('robotChat');
    const robotChatClose = document.getElementById('robotChatClose');
    const robotInput = document.getElementById('robotInput');
    const robotSend = document.getElementById('robotSend');
    const robotMessages = document.getElementById('robotMessages');
    const robotStatus = document.getElementById('robotStatus');
    const robotMouth = document.querySelector('.robot-mouth');

    // ========================
    // SMART LOCAL CHATBOT (no API needed)
    // ========================

    const knowledgeBase = [
        {
            keywords: ['привет', 'здравствуй', 'начать', 'hello', 'hi'],
            responses: [
                'Привет! 👋 Я AI-помощник ITHUB. Чем я могу помочь вашему бизнесу сегодня?',
                'Здравствуйте! 🌟 Я здесь, чтобы рассказать об автоматизации и ИИ-решениях ITHUB. Какой у вас вопрос?'
            ],
            emotion: 'happy'
        },
        {
            keywords: ['автоматизаци', 'автомат', 'процесс', 'оптимизац'],
            responses: [
                '⚙️ Автоматизация — это наше всё!<br><br>Мы внедряем:<br>• Умные CRM и ERP системы<br>• Автоматизацию документооборота<br>• Роботизацию рутинных задач (RPA)<br><br>Это освобождает до 40% времени ваших сотрудников. Хотите узнать подробнее о внедрении?',
                'Мы помогаем избавиться от рутины. 🚀 Наши решения позволяют масштабировать бизнес без кратного увеличения штата.'
            ],
            emotion: 'excited'
        },
        {
            keywords: ['ии', 'нейросеть', 'ai', 'intelligence', 'интеллект'],
            responses: [
                '🤖 ИИ — это сердце наших решений.<br><br>Мы разрабатываем:<br>• Кастомные чат-боты на базе LLM<br>• Системы компьютерного зрения<br>• Предиктивную аналитику продаж<br><br>Ваш бизнес станет на порядок умнее! 🧠'
            ],
            emotion: 'excited'
        },
        {
            keywords: ['цена', 'стоимость', 'сколько стоит', 'прайс', 'деньги'],
            responses: [
                '💰 Стоимость проекта всегда индивидуальна и зависит от сложности задач.<br><br>Типовой аудит процессов — бесплатно. Внедрение простых AI-агентов начинается от 150 000 ₽. <br><br>Оставьте заявку в форме внизу страницы, и мы подготовим для вас коммерческое предложение! 📄'
            ],
            emotion: 'thinking'
        },
        {
            keywords: ['срок', 'время', 'когда', 'длится'],
            responses: [
                '⏳ Мы работаем быстро!<br><br>• Аудит: 3-5 дней<br>• MVP решения: 2-4 недели<br>• Полная интеграция: от 1 месяца<br><br>Мы ценим время наших клиентов. ⏱️'
            ],
            emotion: 'happy'
        },
        {
            keywords: ['награды', 'достижения', 'победы', 'места', 'хакатон'],
            responses: [
                '🏆 Нам есть чем гордиться!<br><br>Мы побеждали в крупнейших хакатонах («Цифровой прорыв»), брали золото WorldSkills и признаны лучшим IT-колледжем! <br><br>Посмотрите раздел «Достижения» на главной странице — там основные вехи нашей истории! ✨'
            ],
            emotion: 'happy'
        },
        {
            keywords: ['отзыв', 'клиенты', 'реф', 'рекомендац'],
            responses: [
                '⭐ Нам доверяют лидеры рынка.<br><br>Наши клиенты отмечают не только техническое качество, но и глубокое понимание бизнес-задач. Прокрутите страницу до раздела «Отзывы», чтобы прочитать мнение наших партнёров! ⬇️'
            ],
            emotion: 'happy'
        },
        {
            keywords: ['спасибо', 'благодар', 'спс', 'thanks'],
            responses: [
                'Рад был помочь! 😊 Если возникнут вопросы по автоматизации — я всегда на связи. Удачи вашему бизнесу! 🚀',
                'Всегда пожалуйста! 🤗 Будем рады видеть вас среди наших партнёров!'
            ],
            emotion: 'happy'
        },
        {
            keywords: ['пока', 'до свидан', 'bye', 'увидимся'],
            responses: [
                'До свидания! 👋 Ждём вашего обращения в ITHUB Solutions! Удачного дня 😊',
                'Всего доброго! 🌟 Если надумаете масштабировать бизнес — вы знаете, к кому обратиться!'
            ],
            emotion: 'happy'
        }
    ];

    const fallbackResponses = [
        'Отличный вопрос! 🤔 Я могу подробно рассказать про:<br><br>⚙️ Автоматизацию процессов<br>🤖 Внедрение ИИ<br>💰 Сроки и стоимость<br>📂 Наши достижения и опыт<br><br>Что вас интересует больше всего?',
        'Хм, давайте я помогу вам сориентироваться! 😊 Спросите меня про:<br><br>• Наши услуги (ИИ, Автоматизация, Разработка)<br>• Примерные сроки внедрения<br>• Как заказать аудит<br>• Опыт в вашей нише<br><br>О чём рассказать?',
        'Я пока учусь, но уже отлично разбираюсь в:<br><br>📈 Масштабировании бизнеса<br>🤖 Нейросетях для компаний<br>💡 Цифровой трансформации<br><br>Попробуйте спросить об этом!'
    ];

    let isLoading = false;

    // Find best matching response
    function getResponse(userText) {
        const lower = userText.toLowerCase();
        let bestMatch = null;
        let bestScore = 0;

        for (const entry of knowledgeBase) {
            let score = 0;
            for (const kw of entry.keywords) {
                if (lower.includes(kw)) {
                    score += kw.length; // longer keyword matches = more relevant
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestMatch = entry;
            }
        }

        if (bestMatch) {
            const text = bestMatch.responses[Math.floor(Math.random() * bestMatch.responses.length)];
            return { text, emotion: bestMatch.emotion };
        }

        return {
            text: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
            emotion: 'thinking'
        };
    }

    // Toggle chat
    function toggleChat() {
        const isOpen = robotChat.classList.contains('open');
        if (isOpen) {
            robotChat.classList.remove('open');
            robotAssistant.classList.remove('chat-open');
        } else {
            robotChat.classList.add('open');
            robotAssistant.classList.add('chat-open');
            setTimeout(() => robotInput.focus(), 400);
        }
    }

    robotBtn.addEventListener('click', toggleChat);
    robotChatClose.addEventListener('click', () => {
        robotChat.classList.remove('open');
        robotAssistant.classList.remove('chat-open');
    });

    // Set robot emotion
    function setEmotion(emotion) {
        robotAssistant.classList.remove('emotion-happy', 'emotion-thinking', 'emotion-sad', 'emotion-excited');
        if (emotion && emotion !== 'neutral') {
            robotAssistant.classList.add(`emotion-${emotion}`);
        }

        const mouthPaths = {
            happy: 'M28 48 Q40 60 52 48',
            thinking: 'M30 52 Q40 52 50 52',
            sad: 'M28 56 Q40 48 52 56',
            excited: 'M26 47 Q40 62 54 47',
            neutral: 'M28 50 Q40 58 52 50'
        };

        if (robotMouth && mouthPaths[emotion]) {
            robotMouth.setAttribute('d', mouthPaths[emotion]);
        }

        if (emotion !== 'neutral') {
            setTimeout(() => {
                robotAssistant.classList.remove('emotion-happy', 'emotion-thinking', 'emotion-sad', 'emotion-excited');
                if (robotMouth) robotMouth.setAttribute('d', mouthPaths.neutral);
            }, 6000);
        }
    }

    // Add message to chat
    function addMessage(text, isUser = false) {
        const msg = document.createElement('div');
        msg.className = `robot-msg ${isUser ? 'robot-msg-user' : 'robot-msg-bot'}`;
        msg.innerHTML = `<div class="robot-msg-content">${text}</div>`;
        robotMessages.appendChild(msg);
        robotMessages.scrollTop = robotMessages.scrollHeight;
    }

    // Show typing indicator
    function showTyping() {
        const typing = document.createElement('div');
        typing.className = 'robot-msg robot-msg-bot';
        typing.id = 'robotTyping';
        typing.innerHTML = `
            <div class="robot-typing">
                <div class="robot-typing-dot"></div>
                <div class="robot-typing-dot"></div>
                <div class="robot-typing-dot"></div>
            </div>
        `;
        robotMessages.appendChild(typing);
        robotMessages.scrollTop = robotMessages.scrollHeight;
    }

    function hideTyping() {
        const typing = document.getElementById('robotTyping');
        if (typing) typing.remove();
    }

    // Send message (local, no API)
    function sendMessage() {
        const text = robotInput.value.trim();
        if (!text || isLoading) return;

        isLoading = true;
        robotInput.value = '';
        robotSend.disabled = true;

        addMessage(text, true);

        // Simulate "thinking" with typing animation
        setEmotion('thinking');
        robotStatus.innerHTML = '<span class="status-dot" style="background:#fbbf24;"></span>Думаю...';
        showTyping();

        // Random delay 600-1400ms for natural feel
        const delay = 600 + Math.random() * 800;

        setTimeout(() => {
            hideTyping();

            const { text: reply, emotion } = getResponse(text);
            addMessage(reply);
            setEmotion(emotion);
            robotStatus.innerHTML = '<span class="status-dot"></span>Онлайн';

            isLoading = false;
            robotSend.disabled = false;
            robotInput.focus();
        }, delay);
    }

    // Event listeners
    robotSend.addEventListener('click', sendMessage);
    robotInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Robot eye tracking (follow mouse)
    document.addEventListener('mousemove', (e) => {
        const pupilLeft = document.querySelector('.robot-pupil-left');
        const pupilRight = document.querySelector('.robot-pupil-right');
        if (!pupilLeft || !pupilRight) return;

        const btn = robotBtn.getBoundingClientRect();
        const centerX = btn.left + btn.width / 2;
        const centerY = btn.top + btn.height / 2;

        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxMove = 2.5;

        const moveX = (dx / Math.max(dist, 1)) * Math.min(dist / 80, 1) * maxMove;
        const moveY = (dy / Math.max(dist, 1)) * Math.min(dist / 80, 1) * maxMove;

        pupilLeft.setAttribute('cx', 28 + moveX);
        pupilLeft.setAttribute('cy', 35 + moveY);
        pupilRight.setAttribute('cx', 52 + moveX);
        pupilRight.setAttribute('cy', 35 + moveY);
    });

    // Idle blink animation
    setInterval(() => {
        const eyes = document.querySelectorAll('.robot-eye');
        eyes.forEach(eye => {
            const origRy = eye.getAttribute('ry') || eye.getAttribute('r');
            eye.setAttribute('ry', '1');
            setTimeout(() => eye.setAttribute('ry', origRy || '6'), 150);
        });
    }, 4000);

    // ========================
    // ASSEMBLY PARTICLES (HEXAGON)
    // ========================
    function initAssemblyParticles() {
        const canvas = document.getElementById('assemblyCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let W, H;
        const particles = [];
        const count = 1000; // Optimized count
        const mouse = { x: -1000, y: -1000, radius: 100, radiusSq: 10000 };
        let assemblyProgress = 0;

        const colors = [
            '#0080FF', // Deep blue
            '#00F2FF', // Cyan
            '#7B2FFF', // Purple
            '#FFFFFF'  // White highlight
        ];

        function resize() {
            const rect = canvas.getBoundingClientRect();
            W = canvas.width = rect.width;
            H = canvas.height = rect.height;
            generateTargetPoints();
        }

        let targetPoints = [];
        function generateTargetPoints() {
            targetPoints = [];
            const centerX = W / 2;
            const centerY = H / 2;
            const radius = Math.min(W, H) * 0.38;

            // Distribute points across a solid hexagon for better detail
            for (let i = 0; i < count; i++) {
                // Randomly pick one of 6 triangles
                const side = Math.floor(Math.random() * 6);
                const angle1 = side * (Math.PI / 3);
                const angle2 = (side + 1) * (Math.PI / 3);

                // Point in triangle using barycentric coordinates
                const r1 = Math.sqrt(Math.random());
                const r2 = Math.random();

                const tx = (1 - r1) * 0 + (r1 * (1 - r2)) * (radius * Math.cos(angle1)) + (r1 * r2) * (radius * Math.cos(angle2));
                const ty = (1 - r1) * 0 + (r1 * (1 - r2)) * (radius * Math.sin(angle1)) + (r1 * r2) * (radius * Math.sin(angle2));

                targetPoints.push({ x: centerX + tx, y: centerY + ty });
            }
        }

        class AssemblyParticle {
            constructor(index) {
                this.index = index;
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.originX = Math.random() * W;
                this.originY = Math.random() * H;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.size = Math.random() * 1.5 + 0.8;
                this.vx = 0;
                this.vy = 0;
                this.friction = 0.85;
                this.ease = 0.03 + Math.random() * 0.04;
            }

            update() {
                const target = targetPoints[this.index];
                let tx, ty;

                // Progress-based positioning
                if (assemblyProgress <= 1) {
                    // Assemble
                    const p = assemblyProgress;
                    tx = this.originX + (target.x - this.originX) * p;
                    ty = this.originY + (target.y - this.originY) * p;
                } else {
                    // Disappear/Scatter
                    const p = (assemblyProgress - 1) * 2; // Fast scatter
                    const angle = (this.index / count) * Math.PI * 2;
                    const dist = (p * 800) + (Math.sin(this.index) * 100 * p);
                    tx = target.x + Math.cos(angle) * dist;
                    ty = target.y + Math.sin(angle) * dist;
                }

                // Mouse Repulsion (Higher priority than target)
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < mouse.radius * mouse.radius) {
                    const dist = Math.sqrt(distSq);
                    const force = (mouse.radius - dist) / mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    this.vx -= Math.cos(angle) * force * 15;
                    this.vy -= Math.sin(angle) * force * 15;
                }

                // Spring to target
                this.vx += (tx - this.x) * this.ease;
                this.vy += (ty - this.y) * this.ease;

                this.vx *= this.friction;
                this.vy *= this.friction;

                this.x += this.vx;
                this.y += this.vy;
            }

            draw() {
                // Drawing handled in animate loop for performance
            }
        }

        window.addEventListener('resize', resize);
        resize();

        for (let i = 0; i < count; i++) {
            particles.push(new AssemblyParticle(i));
        }

        canvas.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        canvas.addEventListener('mouseleave', () => {
            mouse.x = -1000;
            mouse.y = -1000;
        });

        const PI2 = Math.PI * 2;
        const particlesByColor = {};
        colors.forEach(c => particlesByColor[c] = []);

        function animate() {
            ctx.clearRect(0, 0, W, H);

            let alpha = 1;
            if (assemblyProgress < 0.1) alpha = assemblyProgress / 0.1;
            if (assemblyProgress > 1.6) alpha = Math.max(0, 1 - (assemblyProgress - 1.6) * 2.5);
            ctx.globalAlpha = alpha;

            // Group by color for performance
            particles.forEach(p => {
                p.update();
                if (!particlesByColor[p.color]) particlesByColor[p.color] = [];
                particlesByColor[p.color].push(p);
            });

            for (const color in particlesByColor) {
                ctx.fillStyle = color;
                const group = particlesByColor[color];
                for (let i = 0; i < group.length; i++) {
                    const p = group[i];
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, PI2);
                    ctx.fill();
                }
                group.length = 0; // Clear for next frame
            }
            requestAnimationFrame(animate);
        }
        animate();

        gsap.to({}, {
            scrollTrigger: {
                trigger: '.assembly',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
                onUpdate: self => {
                    // progress: 0 (top visible) to 1 (bottom left)
                    // Map this to a 0-2 range
                    assemblyProgress = self.progress * 2;
                }
            }
        });
    }

    if (typeof gsap !== 'undefined') {
        initAssemblyParticles();
    } else {
        window.addEventListener('load', initAssemblyParticles);
    }

    // ========================
    // PROJECTS SWIPER
    // ========================
    function initProjectsSwiper() {
        if (typeof Swiper === 'undefined') return;

        new Swiper('.projects-swiper', {
            effect: 'coverflow',
            grabCursor: true,
            centeredSlides: true,
            slidesPerView: 'auto',
            loop: true,
            speed: 800,
            coverflowEffect: {
                rotate: 5,
                stretch: 0,
                depth: 100,
                modifier: 2.5,
                slideShadows: false,
            },
            pagination: {
                el: '.projects-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.projects-swiper-next',
                prevEl: '.projects-swiper-prev',
            },
            breakpoints: {
                320: {
                    slidesPerView: 1.2,
                    coverflowEffect: {
                        depth: 50,
                        modifier: 1,
                    }
                },
                768: {
                    slidesPerView: 2.2,
                },
                1024: {
                    slidesPerView: 3,
                }
            }
        });
    }

    initProjectsSwiper();

    // ========================
    // STATS PARTICLES (Digits — like Innovations)
    // ========================
    function initStatsParticles() {
        const STAT_COLORS = ['#0080FF', '#00F2FF', '#7B2FFF', '#FFFFFF'];
        const DIGITS = {
            '0': [31, 17, 17, 17, 31], '1': [0, 0, 31, 0, 0], '2': [29, 21, 21, 21, 23],
            '3': [21, 21, 21, 21, 31], '4': [7, 4, 4, 4, 31], '5': [23, 21, 21, 21, 29],
            '6': [31, 21, 21, 21, 29], '7': [1, 1, 1, 1, 31], '8': [31, 21, 21, 21, 31],
            '9': [23, 21, 21, 21, 31], '+': [4, 4, 31, 4, 4], '%': [25, 2, 4, 8, 19]
        };

        document.querySelectorAll('.stat-card').forEach(card => {
            const canvas = card.querySelector('.stat-particles-canvas');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            const statText = card.dataset.statText || '';
            let W, H;
            const particles = [];
            const count = Math.min(400, Math.max(120, statText.length * 80));
            const mouse = { x: -1000, y: -1000, radius: 70 };
            let assemblyProgress = 0;

            let targetPoints = [];

            function generateTargetPoints() {
                targetPoints = [];
                const cellW = 5;
                const cellH = 5;
                const charGap = 6;
                let totalWidth = 0;

                for (const char of statText) {
                    totalWidth += 5 * cellW + charGap;
                }
                totalWidth -= charGap;

                const startX = (W - totalWidth) / 2;
                const startY = (H - 7 * cellH) / 2;
                let charPos = 0;

                for (const char of statText) {
                    const mask = DIGITS[char] || DIGITS['0'];
                    mask.forEach((colMask, x) => {
                        for (let y = 0; y < 7; y++) {
                            if ((colMask >> y) & 1) {
                                targetPoints.push({
                                    x: startX + charPos * (5 * cellW + charGap) + x * cellW + cellW / 2,
                                    y: startY + y * cellH + cellH / 2
                                });
                            }
                        }
                    });
                    charPos++;
                }

                while (targetPoints.length < count) {
                    const src = targetPoints[Math.floor(Math.random() * targetPoints.length)];
                    if (src) {
                        targetPoints.push({
                            x: src.x + (Math.random() - 0.5) * 3,
                            y: src.y + (Math.random() - 0.5) * 3
                        });
                    } else {
                        targetPoints.push({ x: W / 2, y: H / 2 });
                    }
                }
            }

            class StatParticle {
                constructor(index) {
                    this.index = index;
                    this.x = Math.random() * W;
                    this.y = Math.random() * H;
                    this.originX = Math.random() * W;
                    this.originY = Math.random() * H;
                    this.color = STAT_COLORS[Math.floor(Math.random() * STAT_COLORS.length)];
                    this.size = Math.random() * 1.4 + 0.7;
                    this.vx = 0;
                    this.vy = 0;
                    this.friction = 0.85;
                    this.ease = 0.03 + Math.random() * 0.04;
                }

                update() {
                    const target = targetPoints[this.index % targetPoints.length];
                    let tx, ty;

                    if (assemblyProgress <= 1) {
                        const p = assemblyProgress;
                        tx = this.originX + (target.x - this.originX) * p;
                        ty = this.originY + (target.y - this.originY) * p;
                    } else {
                        tx = target.x;
                        ty = target.y;
                    }

                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < mouse.radius * mouse.radius) {
                        const dist = Math.sqrt(distSq);
                        const force = (mouse.radius - dist) / mouse.radius;
                        const angle = Math.atan2(dy, dx);
                        this.vx -= Math.cos(angle) * force * 10;
                        this.vy -= Math.sin(angle) * force * 10;
                    }

                    this.vx += (tx - this.x) * this.ease;
                    this.vy += (ty - this.y) * this.ease;
                    this.vx *= this.friction;
                    this.vy *= this.friction;
                    this.x += this.vx;
                    this.y += this.vy;
                }
            }

            function resize() {
                const rect = canvas.getBoundingClientRect();
                W = canvas.width = rect.width;
                H = canvas.height = rect.height;
                generateTargetPoints();
            }

            resize();
            window.addEventListener('resize', resize);

            for (let i = 0; i < count; i++) {
                particles.push(new StatParticle(i));
            }

            canvas.addEventListener('mousemove', e => {
                const rect = canvas.getBoundingClientRect();
                mouse.x = e.clientX - rect.left;
                mouse.y = e.clientY - rect.top;
            });

            canvas.addEventListener('mouseleave', () => {
                mouse.x = -1000;
                mouse.y = -1000;
            });

            const particlesByColor = {};
            STAT_COLORS.forEach(c => { particlesByColor[c] = []; });
            const PI2 = Math.PI * 2;

            function animate() {
                ctx.clearRect(0, 0, W, H);

                let alpha = Math.min(1, assemblyProgress / 0.15 + 0.001);
                ctx.globalAlpha = alpha;

                particles.forEach(p => {
                    p.update();
                    particlesByColor[p.color].push(p);
                });

                for (const color of STAT_COLORS) {
                    ctx.fillStyle = color;
                    const group = particlesByColor[color];
                    for (let i = 0; i < group.length; i++) {
                        const p = group[i];
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, PI2);
                        ctx.fill();
                    }
                    group.length = 0;
                }

                requestAnimationFrame(animate);
            }

            animate();

            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                gsap.to({}, {
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 85%',
                        end: 'bottom 20%',
                        scrub: 1.2,
                        onUpdate: self => {
                            assemblyProgress = Math.min(1, self.progress * 1.8);
                        }
                    }
                });
            } else {
                assemblyProgress = 1;
            }
        });
    }

    if (typeof gsap !== 'undefined') {
        initStatsParticles();
    } else {
        window.addEventListener('load', initStatsParticles);
    }

});
