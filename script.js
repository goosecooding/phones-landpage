gsap.registerPlugin(ScrollTrigger);

/* ============================
   THEME TOGGLE
============================ */
document.getElementById('themeToggle').addEventListener('click', () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
});

/* ============================
   CINEMATIC INTRO TIMELINE
============================ */
gsap.timeline({
    onComplete() {
        document.getElementById('intro').style.display = 'none';
        startMainAnimations();
    }
})
    .to('#intro-logo', { opacity: 1, duration: 1.2, ease: 'power2.out' })
    .to('#intro-logo', { opacity: 0, duration: 0.7, delay: 0.7, ease: 'power2.in' })
    .fromTo('#intro-hook',
        { opacity: 0, x: 100 },
        { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }, '-=0.1')
    .to('#intro-hook', { opacity: 0, duration: 0.6, delay: 0.6, ease: 'power2.in' })
    .to('#intro', { opacity: 0, duration: 0.9, ease: 'power2.inOut' });

/* ============================
   MAIN ANIMATIONS — run after intro
============================ */
function startMainAnimations() {
    // Nav fade in
    gsap.to('nav', { opacity: 1, duration: 0.8, ease: 'power2.out' });

    // Hero elements stagger in
    gsap.timeline({ defaults: { ease: 'power3.out' } })
        .to('.hero-label', { opacity: 1, y: 0, duration: 0.7 })
        .to('.hero-headline', { opacity: 1, y: 0, duration: 0.9 }, '-=0.4')
        .to('.hero-sub', { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
        .to('#phoneMain', { opacity: 1, y: 0, duration: 1, ease: 'power4.out' }, '-=0.3')
        .to('#swatches', { opacity: 1, duration: 0.5 }, '-=0.2')
        .to('#heroCta', { opacity: 1, duration: 0.6 }, '-=0.3');

    setupScrollReveal();
    setupPhoneDrag();
    setupSwatches();
    setupBrands();
    setupCartButtons();
    setupRipple();
}

/* ============================
   SCROLL TRIGGER REVEALS
============================ */
function setupScrollReveal() {
    gsap.utils.toArray('.reveal').forEach(el => {
        gsap.fromTo(el,
            { opacity: 0, y: 44 },
            {
                opacity: 1, y: 0, duration: 0.85, ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
            }
        );
    });

    gsap.fromTo('.pricing-card',
        { opacity: 0, y: 56, scale: 0.97 },
        {
            opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out',
            stagger: 0.13,
            scrollTrigger: { trigger: '.pricing-grid', start: 'top 84%', once: true }
        }
    );
}

/* ============================
   PHONE DRAG / HOVER STACK EFFECT
============================ */
function setupPhoneDrag() {
    const showcase = document.getElementById('phone-showcase');
    const phoneMain = document.getElementById('phoneMain');
    const back1 = document.getElementById('phoneBack1');
    const back2 = document.getElementById('phoneBack2');
    let isDragging = false;
    let startX = 0, currentX = 0;

    /* Hover → reveal stacked cards */
    showcase.addEventListener('mouseenter', () => {
        gsap.to(back1, { opacity: 1, x: -32, rotation: -5, scale: 0.93, duration: 0.5, ease: 'power3.out' });
        gsap.to(back2, { opacity: 1, x: 32, rotation: 5, scale: 0.87, duration: 0.5, ease: 'power3.out' });
    });
    showcase.addEventListener('mouseleave', () => {
        if (isDragging) return;
        gsap.to(back1, { opacity: 0, x: 0, rotation: 0, scale: 1, duration: 0.5 });
        gsap.to(back2, { opacity: 0, x: 0, rotation: 0, scale: 1, duration: 0.5 });
        gsap.to(phoneMain, { x: 0, rotation: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
    });

    /* Drag */
    showcase.addEventListener('mousedown', e => {
        isDragging = true;
        startX = e.clientX - currentX;
        showcase.style.cursor = 'grabbing';
        phoneMain.classList.remove('floating');
    });
    document.addEventListener('mousemove', e => {
        if (!isDragging) return;
        currentX = e.clientX - startX;
        const cx = Math.max(-110, Math.min(110, currentX));
        const rot = cx * 0.11;
        gsap.to(phoneMain, { x: cx, rotation: rot, duration: 0.1 });
        gsap.to(back1, { x: cx * 0.6 - 32, rotation: rot - 5, duration: 0.2 });
        gsap.to(back2, { x: cx * 0.3 + 32, rotation: rot + 5, duration: 0.3 });
    });
    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false; currentX = 0;
        showcase.style.cursor = 'grab';
        gsap.to(phoneMain, { x: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' });
        gsap.to(back1, { x: -32, rotation: -5, duration: 0.7, ease: 'elastic.out(1,0.4)' });
        gsap.to(back2, { x: 32, rotation: 5, duration: 0.8, ease: 'elastic.out(1,0.4)' });
        setTimeout(() => phoneMain.classList.add('floating'), 900);
    });

    /* Touch */
    showcase.addEventListener('touchstart', e => {
        isDragging = true;
        startX = e.touches[0].clientX - currentX;
        phoneMain.classList.remove('floating');
    }, { passive: true });
    showcase.addEventListener('touchmove', e => {
        if (!isDragging) return;
        currentX = e.touches[0].clientX - startX;
        const cx = Math.max(-80, Math.min(80, currentX));
        gsap.to(phoneMain, { x: cx, rotation: cx * 0.1, duration: 0.1 });
    }, { passive: true });
    showcase.addEventListener('touchend', () => {
        isDragging = false; currentX = 0;
        gsap.to(phoneMain, { x: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' });
        setTimeout(() => phoneMain.classList.add('floating'), 900);
    });
}

/* ============================
   COLOR SWATCHES
   Tints the phone card's border glow.
   To swap actual images per colour, set mainPhoneImg.src in the click handler.
============================ */
function setupSwatches() {
    const swatches = document.querySelectorAll('.swatch');
    const phoneMain = document.getElementById('phoneMain');

    swatches.forEach(sw => {
        sw.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            sw.classList.add('active');
            const color = sw.dataset.color;

            gsap.to(phoneMain, {
                keyframes: [
                    { scale: 0.96, duration: 0.1 },
                    { scale: 1, duration: 0.35, ease: 'elastic.out(1,0.5)' }
                ]
            });
            phoneMain.style.boxShadow =
                `0 0 0 1px rgba(255,255,255,0.05),
             0 40px 80px rgba(0,0,0,0.72),
             0 0 110px ${color}44`;
            phoneMain.style.borderColor = `${color}55`;
        });
    });
}

/* ============================
   BRAND DETAIL PANEL
============================ */
const brandData = {
    samsung: {
        title: 'Samsung Galaxy',
        img: 'w.png',
        features: ['200MP ProVisual Camera', 'Snapdragon 8 Gen 3', 'Dynamic AMOLED 2X', '5000mAh · 65W Charge', 'DeX Desktop Mode', 'Galaxy AI Features'],
        desc: 'Samsung Galaxy pushes Android to its limits — cutting-edge displays, powerhouse processors, and a camera system that rivals dedicated cameras.'
    },
    apple: {
        title: 'Apple iPhone',
        img: 'brand-new-iphone-17-pro-max-in-cosmic-orange-on-black-background-removebg-preview.png',
        features: ['A18 Pro Bionic Chip', 'ProRAW & ProRes Video', 'Ceramic Shield Front', 'Titanium Frame', 'Dynamic Island', 'Emergency Satellite SOS'],
        desc: 'The iPhone defines the premium smartphone category — hardware and software in perfect harmony, delivering an experience that simply works.'
    },
    xiaomi: {
        title: 'Xiaomi 14 Series',
        img: 'xi.png',
        features: ['Leica Tuned Optics', 'Snapdragon 8 Gen 3', 'HyperOS 2.0', '90W HyperCharge', 'IP68 Rated', 'LTPO AMOLED'],
        desc: 'Xiaomi delivers flagship-tier performance at accessible price points — Leica cameras, lightning charging, and a design that punches above its weight.'
    },
    others: {
        title: 'Curated Selection',
        img: 'https://placehold.co/160x280/0a0a1e/c8a96e?text=Others',
        features: ['Sony Xperia — Cinema', 'OnePlus — Fast & Fluid', 'Google Pixel — AI Camera', 'Nothing — Transparent', 'ASUS ROG — Gaming', 'Motorola — Pure Android'],
        desc: 'Our curated selection gathers the most innovative devices from across the globe — each chosen for a unique, standout strength.'
    }
};

function setupBrands() {
    const panel = document.getElementById('brand-panel');
    let active = null;

    document.querySelectorAll('.brand-item').forEach(item => {
        item.addEventListener('click', () => {
            const brand = item.dataset.brand;
            const data = brandData[brand];

            if (active === brand) {             // toggle off
                panel.classList.remove('open');
                active = null;
                return;
            }
            active = brand;

            document.getElementById('bp-title').textContent = data.title;
            document.getElementById('bp-desc').textContent = data.desc;
            document.getElementById('bp-img').src = data.img;
            document.getElementById('bp-img').alt = data.title;

            document.getElementById('bp-features').innerHTML =
                data.features.map(f => `<li>${f}</li>`).join('');

            panel.classList.add('open');
            gsap.fromTo('.brand-panel-inner',
                { opacity: 0, y: 14 },
                { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
            );
        });
    });
}

/* ============================
   ADD TO CART TOAST
============================ */
function setupCartButtons() {
    const toast = document.getElementById('cart-feedback');
    let timer;
    document.querySelectorAll('.add-cart-btn, #orderBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            clearTimeout(timer);
            toast.classList.add('show');
            timer = setTimeout(() => toast.classList.remove('show'), 2600);
            gsap.to(btn, {
                keyframes: [
                    { scale: 0.94, duration: 0.1 },
                    { scale: 1, duration: 0.35, ease: 'elastic.out(1,0.5)' }
                ]
            });
        });
    });
}

/* ============================
   RIPPLE ON BUTTONS
============================ */
function setupRipple() {
    document.querySelectorAll('.btn-cta, .btn-buy').forEach(btn => {
        btn.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            const size = Math.max(rect.width, rect.height);
            ripple.style.cssText = `
            width:${size}px; height:${size}px;
            left:${e.clientX - rect.left - size / 2}px;
            top:${e.clientY - rect.top - size / 2}px;
          `;
            this.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        });
    });
}