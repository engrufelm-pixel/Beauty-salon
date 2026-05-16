/* ============================================================
   VELOUR Beauty Studio — Main Script
   ============================================================ */

/* --- Header scroll effect --- */
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });

/* --- Burger / Mobile menu --- */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    burger.classList.toggle('active');
    burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    document.body.style.overflow = isOpen ? 'hidden' : '';
});

document.querySelectorAll('.mobile-nav__link, .mobile-nav .btn').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    burger.classList.remove('active');
    burger.setAttribute('aria-label', 'Открыть меню');
    document.body.style.overflow = '';
}

/* --- Smooth scroll for anchor links --- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        closeMobileMenu();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});

/* --- Reviews Slider --- */
(function initSlider() {
    const track = document.getElementById('reviewsTrack');
    const dots = document.querySelectorAll('.reviews__dot');
    const cards = track ? track.querySelectorAll('.review-card') : [];
    if (!track || !cards.length) return;

    let current = 0;
    let autoplayTimer = null;

    function getVisible() {
        if (window.innerWidth <= 600) return 1;
        if (window.innerWidth <= 900) return 2;
        return 3;
    }

    function getMax() {
        return Math.max(0, cards.length - getVisible());
    }

    function slideTo(index) {
        const max = getMax();
        current = Math.max(0, Math.min(index, max));
        const cardEl = cards[0];
        const gap = 24;
        const offset = current * (cardEl.offsetWidth + gap);
        track.style.transform = `translateX(-${offset}px)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function next() { slideTo(current >= getMax() ? 0 : current + 1); }
    function prev() { slideTo(current <= 0 ? getMax() : current - 1); }

    function startAutoplay() {
        clearInterval(autoplayTimer);
        autoplayTimer = setInterval(next, 4500);
    }

    document.getElementById('reviewsNext').addEventListener('click', () => { next(); startAutoplay(); });
    document.getElementById('reviewsPrev').addEventListener('click', () => { prev(); startAutoplay(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { slideTo(i); startAutoplay(); }));

    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); startAutoplay(); }
    }, { passive: true });

    window.addEventListener('resize', () => slideTo(current), { passive: true });
    startAutoplay();
})();

/* --- Intersection observer for fade-in animations --- */
(function initAnimations() {
    const observer = new IntersectionObserver(
        entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        }),
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    const selectors = [
        '.service-card', '.master-card', '.review-card',
        '.gallery__item', '.about__content', '.about__visual',
        '.section__head', '.booking__content', '.booking__form',
    ];

    document.querySelectorAll(selectors.join(', ')).forEach((el, i) => {
        el.classList.add('anim');
        if (i % 3 === 1) el.classList.add('anim--delay-1');
        if (i % 3 === 2) el.classList.add('anim--delay-2');
        observer.observe(el);
    });
})();

/* --- Booking form --- */
const bookingForm = document.getElementById('bookingForm');
const successModal = document.getElementById('successModal');
const modalClose = document.getElementById('modalClose');

if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        if (!name || !phone) {
            const missing = !name ? 'name' : 'phone';
            document.getElementById(missing).focus();
            document.getElementById(missing).style.borderColor = '#e05050';
            return;
        }

        successModal.classList.add('open');
        bookingForm.reset();
        document.querySelectorAll('.form-group input, .form-group select').forEach(el => {
            el.style.borderColor = '';
        });
    });
}

if (modalClose) {
    modalClose.addEventListener('click', () => successModal.classList.remove('open'));
}
if (successModal) {
    successModal.addEventListener('click', e => {
        if (e.target === successModal) successModal.classList.remove('open');
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') successModal.classList.remove('open');
    });
}

/* --- Phone number mask --- */
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', e => {
        let digits = e.target.value.replace(/\D/g, '');
        if (digits.startsWith('8')) digits = '7' + digits.slice(1);
        if (!digits.startsWith('7') && digits.length > 0) digits = '7' + digits;
        digits = digits.slice(0, 11);

        let result = '';
        if (digits.length > 0)  result = '+7';
        if (digits.length > 1)  result += ' (' + digits.slice(1, 4);
        if (digits.length >= 4) result += ') ';
        if (digits.length > 4)  result += digits.slice(4, 7);
        if (digits.length > 7)  result += '-' + digits.slice(7, 9);
        if (digits.length > 9)  result += '-' + digits.slice(9, 11);

        e.target.value = result;
        e.target.style.borderColor = '';
    });

    phoneInput.addEventListener('focus', () => {
        if (!phoneInput.value) phoneInput.value = '+7 (';
    });
}

/* --- Set min date for date input --- */
const dateInput = document.getElementById('date');
if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}
