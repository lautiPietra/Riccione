document.addEventListener("DOMContentLoaded", () => {

    // =========================================================
    // 1. CAROUSEL DE IMÁGENES
    // =========================================================
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;
    let autoplayInterval;

    function irASlide(index) {
        slides[currentSlide].classList.remove('active');
        if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

        currentSlide = index;

        slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
        irASlide((currentSlide + 1) % slides.length);
    }

    if (slides.length > 1) {
        autoplayInterval = setInterval(nextSlide, 5000);
    }

    // Exponer irASlide globalmente para los dots del HTML
    window.irASlide = (index) => {
        clearInterval(autoplayInterval);
        irASlide(index);
        autoplayInterval = setInterval(nextSlide, 5000);
    };


    // =========================================================
    // 2. SCROLL PROGRESS BAR
    // =========================================================
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const scrollTop = document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            progressBar.style.width = (scrollTop / scrollHeight * 100) + '%';
        }, { passive: true });
    }


    // =========================================================
    // 3. NAVBAR — EFECTO AL SCROLL
    // =========================================================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = "rgba(0, 0, 0, 0.97)";
            navbar.style.boxShadow = "0 5px 20px rgba(0,0,0,0.5)";
            navbar.style.padding = "10px 0";
        } else {
            navbar.style.background = "var(--black)";
            navbar.style.boxShadow = "none";
            navbar.style.padding = "15px 0";
        }
    }, { passive: true });


    // =========================================================
    // 4. BOTÓN VOLVER ARRIBA
    // =========================================================
    const btnTop = document.getElementById('btn-top');
    if (btnTop) {
        window.addEventListener('scroll', () => {
            btnTop.classList.toggle('visible', window.scrollY > 400);
        }, { passive: true });
    }

    // Expuesto globalmente para el onclick del botón en el HTML
    // eslint-disable-next-line no-unused-vars
    window['scrollToTop'] = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };


    // =========================================================
    // 5. ANIMACIÓN DE CONTADORES (Stats)
    // =========================================================
    function animarContador(el) {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duracion = target > 100 ? 2000 : 1200;
        let actual = 0;

        const timer = setInterval(() => {
            actual += Math.ceil(target / (duracion / 16));
            if (actual >= target) {
                actual = target;
                clearInterval(timer);
            }
            el.textContent = actual.toLocaleString('es-AR');
        }, 16);
    }

    const contadores = document.querySelectorAll('.stat-number');
    if (contadores.length > 0) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animarContador(entry.target);
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        contadores.forEach(el => statsObserver.observe(el));
    }


    // =========================================================
    // 6. ANIMACIONES DE REVELACIÓN (Intersection Observer)
    // =========================================================
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");

                if (entry.target.classList.contains('locales-grid')) {
                    entry.target.querySelectorAll('.local-card-mini').forEach((card, i) => {
                        setTimeout(() => {
                            card.style.opacity = "1";
                            card.style.transform = "translateY(0)";
                        }, i * 150);
                    });
                }

                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".slide-up, .locales-grid").forEach(el => observer.observe(el));


    // =========================================================
    // 7. ANIMACIÓN DE TÍTULOS ELEGANTES
    // =========================================================
    const elegantTitles = document.querySelectorAll('.elegant-title');
    elegantTitles.forEach(title => {
        title.style.letterSpacing = "10px";
        title.style.opacity = "0";
        title.style.transition = "letter-spacing 1.5s ease-out, opacity 1.5s ease-out";

        new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                title.style.letterSpacing = "2px";
                title.style.opacity = "1";
            }
        }, { threshold: 0.5 }).observe(title);
    });


    // =========================================================
    // 8. HAMBURGER MENU
    // =========================================================
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });

        // Cerrar al hacer click fuera
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
                hamburger.classList.remove('open');
                navLinks.classList.remove('open');
            }
        });
    }

    window.cerrarMenu = () => {
        hamburger?.classList.remove('open');
        navLinks?.classList.remove('open');
    };

    // =========================================================
    // 9. SMOOTH SCROLL
    // =========================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                window.scrollTo({ top: targetEl.offsetTop - 70, behavior: 'smooth' });
            }
        });
    });

});
