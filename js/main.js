

document.addEventListener('DOMContentLoaded', () => {

    // =============================================================
    // 1. FANCYBOX 5 — МОДАЛЬНА ГАЛЕРЕЯ ТА МАСШТАБУВАННЯ (ZOOM + FADE)
    // =============================================================
    try {
        if (typeof Fancybox !== 'undefined') {
            // 1.1. Галерея інтер'єру ("coffee-gallery") з ефектом fade
            Fancybox.bind('[data-fancybox="coffee-gallery"]', {
                Carousel: {
                    transition: "fade",
                },
                Images: {
                    zoom: true,
                },
                closeButton: "inside",
                dragToClose: true,
                backdropClick: "close",
                Toolbar: {
                    display: {
                        left: ["infobar"],
                        middle: [],
                        right: ["zoom", "slideshow", "fullscreen", "close"],
                    },
                },
                showClass: "f-fadeIn",
                hideClass: "f-fadeOut"
            });

            // 1.2. Загальна галерея товарів та сетів
            Fancybox.bind('[data-fancybox]', {
                Images: {
                    zoom: true
                },
                closeButton: "inside",
                dragToClose: true,
                backdropClick: "close"
            });
        }
    } catch (err) {
        console.warn("Fancybox не ініціалізовано:", err);
    }

    // =============================================================
    // 2. SWIPER V11 — СЛАЙДЕР ВІДГУКІВ КЛІЄНТІВ
    // =============================================================
    try {
        if (document.querySelector('.reviews-swiper') && typeof Swiper !== 'undefined') {
            new Swiper('.reviews-swiper', {
                slidesPerView: 1,
                spaceBetween: 24,
                loop: true,
                grabCursor: true,
                autoplay: {
                    delay: 4500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                },
                pagination: {
                    el: '.reviews-swiper .swiper-pagination',
                    clickable: true,
                    dynamicBullets: true,
                },
                navigation: {
                    nextEl: '.reviews-next-btn',
                    prevEl: '.reviews-prev-btn',
                },
                breakpoints: {
                    640: {
                        slidesPerView: 2,
                        spaceBetween: 24,
                    },
                    1024: {
                        slidesPerView: 3,
                        spaceBetween: 32,
                    }
                }
            });
        }
    } catch (err) {
        console.warn("Swiper не ініціалізовано:", err);
    }

    // =============================================================
    // 3. TYPED.JS — АВТОМАТИЧНИЙ ДРУК ТЕКСТУ В HERO-СЕКЦІЇ (#typed-text)
    // =============================================================
    try {
        if (document.getElementById('typed-text') && typeof Typed !== 'undefined') {
            new Typed('#typed-text', {
                strings: [
                    'крафтові сири та вина.',
                    'карпатські делікатеси.',
                    'авторські українські вина.'
                ],
                typeSpeed: 50,    // Швидкість друкування в мс
                backSpeed: 30,    // Швидкість стирання в мс
                loop: true        // Безкінечний цикл
            });
        }
    } catch (err) {
        console.warn("Typed.js не ініціалізовано:", err);
    }

});
