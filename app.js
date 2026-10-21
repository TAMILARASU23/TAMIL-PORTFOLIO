/**
 * Tamilarasu S (Tamil) - Portfolio Scripts
 * Ultra-Smooth Precision Cursor, Category Filters, Modals, Parallax & Form Handlers
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Top Scroll Progress Indicator
       ========================================================================== */
    const scrollProgressBar = document.getElementById('scrollProgress');
    const updateScrollProgress = () => {
        if (!scrollProgressBar) return;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgressBar.style.width = `${progress}%`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    /* ==========================================================================
       2. Opening Intro Preloader Animation
       ========================================================================== */
    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloaderBar');
    const preloaderNumber = document.getElementById('preloaderNumber');

    if (preloader && preloaderBar && preloaderNumber) {
        let progress = 0;
        const preloaderInterval = setInterval(() => {
            progress += Math.floor(Math.random() * 14) + 8;
            if (progress >= 100) {
                progress = 100;
                clearInterval(preloaderInterval);
                preloaderBar.style.width = '100%';
                preloaderNumber.textContent = '100%';

                setTimeout(() => {
                    preloader.classList.add('loaded');
                }, 220);
            } else {
                preloaderBar.style.width = `${progress}%`;
                preloaderNumber.textContent = `${progress}%`;
            }
        }, 20);
    }

    /* ==========================================================================
       3. Ultra-Crisp Precision Custom Cursor (Zero Smudge & Fluid Spring)
       ========================================================================== */
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    if (cursorDot && cursorRing && !isTouchDevice) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let dotX = mouseX, dotY = mouseY;
        let ringX = mouseX, ringY = mouseY;
        let isCursorVisible = false;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!isCursorVisible) {
                isCursorVisible = true;
                cursorDot.style.opacity = '1';
                cursorRing.style.opacity = '1';
            }
        });

        document.addEventListener('mouseleave', () => {
            isCursorVisible = false;
            cursorDot.style.opacity = '0';
            cursorRing.style.opacity = '0';
        });

        document.addEventListener('mouseenter', () => {
            isCursorVisible = true;
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.add('cursor-active');
        });

        document.addEventListener('mouseup', () => {
            document.body.classList.remove('cursor-active');
        });

        // Fast & crisp 60fps / 120fps physics loop with ease
        const renderCursor = () => {
            dotX += (mouseX - dotX) * 0.55;
            dotY += (mouseY - dotY) * 0.55;

            ringX += (mouseX - ringX) * 0.2;
            ringY += (mouseY - ringY) * 0.2;

            cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
            cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

            requestAnimationFrame(renderCursor);
        };
        requestAnimationFrame(renderCursor);

        // Hover effect for interactive elements with magnetic assist
        const interactiveSelectors = 'a, button, .marketplace-card, .automation-card, .service-card, .stat-card, .skills-card, .quick-link, .floating-badge, input, select, textarea';
        const interactiveElements = document.querySelectorAll(interactiveSelectors);

        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('cursor-hover');
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-hover');
            });
        });
    }

    /* ==========================================================================
       4. Navigation, Mobile Menu & Active Section Highlighting
       ========================================================================== */
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');

            const bars = navToggle.querySelectorAll('.bar');
            if (navMenu.classList.contains('active')) {
                bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
                bars[1].style.opacity = '0';
                bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
            } else {
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                if (navToggle) {
                    navToggle.classList.remove('active');
                    const bars = navToggle.querySelectorAll('.bar');
                    bars[0].style.transform = 'none';
                    bars[1].style.opacity = '1';
                    bars[2].style.transform = 'none';
                }
            }
        });
    });

    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;

        if (navbar) {
            if (scrollY > 40) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120;
            const sectionId = current.getAttribute('id');
            const targetLink = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);

            if (targetLink && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(l => l.classList.remove('active'));
                targetLink.classList.add('active');
            }
        });
    }, { passive: true });

    /* ==========================================================================
       5. Typing Text Effect
       ========================================================================== */
    const typedTextEl = document.querySelector('.typed-text');
    if (typedTextEl) {
        const phrases = [
            "E-Commerce Team Leader",
            "15 Marketplaces Specialist",
            "Bulk Catalog & SKU Expert (10,000+ SKUs)",
            "AI Automation & Chrome Extension Developer",
            "Amazon & Myntra Ads Strategist"
        ];
        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let typingSpeed = 90;

        const type = () => {
            const currentPhrase = phrases[phraseIdx];

            if (isDeleting) {
                typedTextEl.textContent = currentPhrase.substring(0, charIdx - 1);
                charIdx--;
                typingSpeed = 45;
            } else {
                typedTextEl.textContent = currentPhrase.substring(0, charIdx + 1);
                charIdx++;
                typingSpeed = 90;
            }

            if (!isDeleting && charIdx === currentPhrase.length) {
                isDeleting = true;
                typingSpeed = 1800;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                typingSpeed = 400;
            }

            setTimeout(type, typingSpeed);
        };

        const cursor = document.createElement('span');
        cursor.className = 'typed-cursor';
        cursor.textContent = '|';
        typedTextEl.parentNode.insertBefore(cursor, typedTextEl.nextSibling);

        type();
    }

    /* ==========================================================================
       6. Stats Smooth Count-up Animation
       ========================================================================== */
    const statsNumbers = document.querySelectorAll('.stat-number, .stat-number-percent');

    const animateCounter = (el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 1800;
        const startTime = performance.now();

        const updateCount = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutProgress = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(easeOutProgress * target);

            el.textContent = currentVal.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                el.textContent = target.toLocaleString();
            }
        };

        requestAnimationFrame(updateCount);
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    statsNumbers.forEach(num => statsObserver.observe(num));

    /* ==========================================================================
       7. Marketplace Category Filter Tabs (Zero Layout Distortions)
       ========================================================================== */
    const mpFilterButtons = document.querySelectorAll('.mp-filter-btn');
    const mpCards = document.querySelectorAll('#marketplacesGrid .marketplace-card');

    if (mpFilterButtons.length && mpCards.length) {
        mpFilterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                mpFilterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                mpCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filter === 'all' || cardCategory === filter) {
                        card.classList.remove('filter-hide');
                    } else {
                        card.classList.add('filter-hide');
                    }
                });
            });
        });
    }

    /* ==========================================================================
       8. Resume Download / Preview Modal
       ========================================================================== */
    const resumeModal = document.getElementById('resumeModal');
    const btnNavResume = document.getElementById('btnNavResume');
    const btnHeroResume = document.getElementById('btnHeroResume');
    const btnCloseResumeModal = document.getElementById('btnCloseResumeModal');

    const openResumeModal = () => {
        if (!resumeModal) return;
        resumeModal.classList.remove('hidden-modal');
        resumeModal.classList.add('active');
    };

    const closeResumeModal = () => {
        if (!resumeModal) return;
        resumeModal.classList.remove('active');
        setTimeout(() => {
            resumeModal.classList.add('hidden-modal');
        }, 200);
    };

    if (btnNavResume) btnNavResume.addEventListener('click', openResumeModal);
    if (btnHeroResume) btnHeroResume.addEventListener('click', openResumeModal);
    if (btnCloseResumeModal) btnCloseResumeModal.addEventListener('click', closeResumeModal);

    if (resumeModal) {
        resumeModal.addEventListener('click', (e) => {
            if (e.target === resumeModal) closeResumeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeResumeModal();
            const formResponseModal = document.getElementById('formResponseModal');
            if (formResponseModal) {
                formResponseModal.classList.add('hidden-modal');
                formResponseModal.classList.remove('active');
            }
        }
    });

    /* ==========================================================================
       9. Scroll Reveal Animations
       ========================================================================== */
    const revealTargets = document.querySelectorAll(
        '.automation-card, .marketplace-card, .service-card, .timeline-item, ' +
        '.skills-card, .education-details-card, .academic-project-card, ' +
        '.stat-card, .executive-summary-card, .contact-info, .contact-form-container'
    );

    revealTargets.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealTargets.forEach(el => revealObserver.observe(el));

    /* ==========================================================================
       10. 3D Card Hover Tilt Effect
       ========================================================================== */
    const tiltCards = document.querySelectorAll('.automation-card, .marketplace-card, .service-card, .stat-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -4;
            const rotateY = ((x - centerX) / centerX) * 4;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    /* ==========================================================================
       11. Button Click Ripple Animation Effect
       ========================================================================== */
    const rippleButtons = document.querySelectorAll('.btn, .social-btn, .quick-link, .mp-filter-btn');
    rippleButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const ripple = document.createElement('span');
            ripple.className = 'click-ripple';
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    /* ==========================================================================
       12. Contact Form Submission (Web3Forms Email & WhatsApp Direct)
       ========================================================================== */
    const contactForm = document.getElementById('portfolioContactForm');
    const btnSubmitWhatsapp = document.getElementById('btnSubmitWhatsapp');
    const formResponseModal = document.getElementById('formResponseModal');
    const modalMessage = document.getElementById('modalMessage');
    const btnCloseResponseModal = document.getElementById('btnCloseResponseModal');
    const formAlert = document.getElementById('formAlert');
    const btnAlertClose = document.getElementById('btnAlertClose');

    if (btnCloseResponseModal && formResponseModal) {
        btnCloseResponseModal.addEventListener('click', () => {
            formResponseModal.classList.add('hidden-modal');
            formResponseModal.classList.remove('active');
        });
    }

    if (btnAlertClose && formAlert) {
        btnAlertClose.addEventListener('click', () => {
            formAlert.classList.add('hidden-alert');
        });
    }

    if (btnSubmitWhatsapp && contactForm) {
        btnSubmitWhatsapp.addEventListener('click', () => {
            const name = document.getElementById('formName').value.trim();
            const email = document.getElementById('formEmail').value.trim();
            const phone = document.getElementById('formPhone').value.trim();
            const service = document.getElementById('formService').value;
            const message = document.getElementById('formMessage').value.trim();

            if (!name) {
                alert('Please enter your name.');
                document.getElementById('formName').focus();
                return;
            }

            let text = `*New Inquiry for Tamilarasu S*\n`;
            text += `--------------------------------\n`;
            text += `*Name:* ${name}\n`;
            if (email) text += `*Email:* ${email}\n`;
            if (phone) text += `*Phone:* ${phone}\n`;
            text += `*Service:* ${service}\n`;
            if (message) text += `*Message:* ${message}\n`;

            const encoded = encodeURIComponent(text);
            const waUrl = `https://wa.me/919487676941?text=${encoded}`;
            window.open(waUrl, '_blank');
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const submitBtn = document.getElementById('btnSubmitEmail');
            const originalContent = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending message...';

            const formData = new FormData(contactForm);

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            })
                .then(async (response) => {
                    let json = await response.json();
                    if (response.status === 200) {
                        if (formResponseModal && modalMessage) {
                            modalMessage.innerHTML = `
                                <i class="fa-solid fa-circle-check text-green" style="font-size: 46px; margin-bottom: 15px; color: #315f4e;"></i><br>
                                <h3 style="margin-bottom: 8px;">Inquiry Sent Successfully!</h3>
                                <p style="font-size: 14px; color: #555e56;">Thank you for getting in touch. Tamilarasu has received your inquiry and will respond within 24 hours.</p>
                            `;
                            formResponseModal.classList.remove('hidden-modal');
                            formResponseModal.classList.add('active');
                        }
                        contactForm.reset();
                    } else {
                        if (formResponseModal && modalMessage) {
                            modalMessage.innerHTML = `
                                <i class="fa-solid fa-triangle-exclamation text-danger" style="font-size: 46px; margin-bottom: 15px; color: #ef4444;"></i><br>
                                <h3 style="margin-bottom: 8px;">Notice</h3>
                                <p style="font-size: 14px; color: #555e56;">${json.message || 'Please check your inputs and try again, or connect directly on WhatsApp.'}</p>
                            `;
                            formResponseModal.classList.remove('hidden-modal');
                            formResponseModal.classList.add('active');
                        }
                    }
                })
                .catch(() => {
                    if (formResponseModal && modalMessage) {
                        modalMessage.innerHTML = `
                            <i class="fa-solid fa-circle-info" style="font-size: 46px; margin-bottom: 15px; color: #315f4e;"></i><br>
                            <h3 style="margin-bottom: 8px;">Direct Connection</h3>
                            <p style="font-size: 14px; color: #555e56;">You can also chat directly with Tamilarasu on WhatsApp (+91 9487676941) or email tamilarasuofficials@gmail.com.</p>
                        `;
                        formResponseModal.classList.remove('hidden-modal');
                        formResponseModal.classList.add('active');
                    }
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalContent;
                });
        });
    }

});
