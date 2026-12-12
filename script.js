// ===== Smooth scroll navbar =====
const header = document.querySelector("header");
const navLinks = document.querySelectorAll('nav a[href^="#"]');
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Jarak dari atas layar agar section tidak tertutup navbar yang fixed
function getOffset() {
    const rect = header.getBoundingClientRect();
    let height = rect.height;
    // Di mobile, abaikan tinggi dropdown menu (hitung tinggi navbar saat tertutup)
    const toggle = document.querySelector(".nav-toggle");
    if (toggle && toggle.offsetParent !== null) {
        height -= document.querySelector("nav ul").getBoundingClientRect().height;
    }
    return rect.top + height + 16;
}

// Easing: pelan di awal, cepat di tengah, pelan di akhir
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

let animationId = null;

function smoothScrollTo(targetY, duration = 800) {
    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    if (animationId) cancelAnimationFrame(animationId);

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        window.scrollTo(0, startY + distance * easeInOutCubic(progress));
        if (progress < 1) {
            animationId = requestAnimationFrame(step);
        } else {
            animationId = null;
        }
    }

    animationId = requestAnimationFrame(step);
}

// Hentikan animasi kalau user scroll sendiri (mouse wheel / sentuh)
["wheel", "touchstart"].forEach((evt) =>
    window.addEventListener(evt, () => {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }, { passive: true })
);

function setActive(id) {
    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
    });
}

// ===== Menu hamburger (mobile) =====
const nav = document.querySelector("nav");
const navToggle = document.querySelector(".nav-toggle");

// ===== Animasi masuk saat elemen terlihat =====
const revealTargets = document.querySelectorAll(
    ".hero .topbar, .hero .col > *, section:not(.hero) .topbar, section:not(.hero) .title, " +
    "section:not(.hero) .row > .col, .timeline-item, .card-company, .card-projects, " +
    ".card-tools, .card-lesson, .card-visi-misi, .doc-item"
);

revealTargets.forEach((element) => element.setAttribute("data-reveal", ""));

if (!prefersReducedMotion.matches && "IntersectionObserver" in window) {
    document.body.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.14) {
                entry.target.classList.add("is-visible");
            } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
                // Sembunyikan lagi hanya kalau elemen sudah keluar sepenuhnya di bawah layar.
                // Kalau di-toggle di tepi layar, geseran translateY membuat elemen
                // keluar-masuk area pantau terus-menerus (animasi goyang).
                entry.target.classList.remove("is-visible");
            }
        });
    }, { threshold: [0, 0.14], rootMargin: "0px 0px -40px 0px" });

    revealTargets.forEach((element) => revealObserver.observe(element));
}

function setMenu(open) {
    nav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", open);
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
}

navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

// Tutup menu kalau layar dibesarkan kembali ke ukuran desktop
window.matchMedia("(min-width: 1081px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
});

navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        setMenu(false); // tutup menu mobile setelah link diklik
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target) return;

        e.preventDefault();
        const targetY = target.getBoundingClientRect().top + window.scrollY - getOffset();
        const maxY = document.documentElement.scrollHeight - window.innerHeight;
        const finalY = Math.max(0, Math.min(targetY, maxY));

        if (prefersReducedMotion.matches) {
            window.scrollTo(0, finalY);
        } else {
            // Durasi menyesuaikan jarak: 500ms – 1200ms
            const duration = Math.min(1200, Math.max(500, Math.abs(finalY - window.scrollY) * 0.5));
            smoothScrollTo(finalY, duration);
        }

        setActive(id);
        history.pushState(null, "", "#" + id);
    });
});

// ===== Update link "active" sesuai section yang sedang terlihat =====
const sections = [...navLinks]
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean)
    // Urutkan sesuai posisi di halaman (urutan menu tidak sama dengan urutan section)
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

function updateActiveOnScroll() {
    const line = getOffset() + 1;
    let current = sections[0];
    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (current) setActive(current.id);
}

window.addEventListener("scroll", () => {
    if (!animationId) updateActiveOnScroll();
}, { passive: true });

// ===== Efek tilt 3D pada foto About Me =====
const tiltEl = document.querySelector("[data-tilt]");
const canHover = window.matchMedia("(hover: hover)").matches;

if (tiltEl && canHover && !prefersReducedMotion.matches) {
    const MAX_TILT = 12; // derajat

    tiltEl.addEventListener("mousemove", (e) => {
        const r = tiltEl.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;  // -0.5 s/d 0.5
        const y = (e.clientY - r.top) / r.height - 0.5;

        tiltEl.classList.add("is-tilting");
        tiltEl.style.setProperty("--rx", (-y * MAX_TILT) + "deg");
        tiltEl.style.setProperty("--ry", (x * MAX_TILT) + "deg");
        tiltEl.style.setProperty("--mx", (x * 2).toFixed(3));
        tiltEl.style.setProperty("--my", (y * 2).toFixed(3));
    });

    tiltEl.addEventListener("mouseleave", () => {
        tiltEl.classList.remove("is-tilting");
        ["--rx", "--ry", "--mx", "--my"].forEach((v) => tiltEl.style.removeProperty(v));
    });
}

// ===== Modal detail project =====
const projectData = {
    "antary-portfolio": {
        number: "01",
        category: "Personal Portfolio",
        title: "Antary Portfolio",
        image: "images/projects/antary-portfolio.png",
        description:
            "Website portfolio pribadi yang memperkenalkan saya sebagai siswa Software Engineering. " +
            "Website ini menampilkan profil, project yang pernah dibuat, skill, pengalaman, serta kontak " +
            "dengan nuansa warna maroon dan pink yang lembut.",
        meta: {
            "Platform": "WordPress",
            "Jenis": "Website Portfolio",
            "Peran": "Desain & pembuatan website",
            "Tahun": "2026"
        },
        sections: [
            "Hero — foto profil, nama, dan tagline",
            "About Me — perkenalan diri dan hal yang sedang dipelajari",
            "My Projects — daftar project yang pernah dibuat",
            "My Skills — Web Development, UI/UX Design, Programming, Creative Tools",
            "Experience & Achievements — OSIS dan penghargaan lomba",
            "Contact — Email, WhatsApp, dan Instagram"
        ]
    },
    "google-business-profile": {
        number: "02",
        category: "Landing Page",
        title: "Google Business Profile",
        image: "images/projects/google-business-profile.png",
        description:
            "Landing page untuk layanan optimasi Google Business Profile. Halaman ini dirancang agar " +
            "pemilik bisnis memahami manfaat profil yang optimal di Google Maps, melihat contoh hasil, " +
            "memilih paket, lalu langsung konsultasi melalui WhatsApp.",
        meta: {
            "Platform": "WordPress",
            "Jenis": "Landing Page Jasa",
            "Peran": "Desain & pembuatan landing page",
            "Tahun": "2026"
        },
        sections: [
            "Hero dengan tombol Konsultasi via WhatsApp",
            "Masalah yang sering dialami bisnis",
            "Layanan optimasi Google Business Profile",
            "Manfaat untuk bisnis",
            "Cara kerja: Analisis, Optimasi, Publikasi, Monitoring",
            "Perbandingan Before vs After",
            "Hasil project klien",
            "Paket harga: Basic, Pro, Premium",
            "Testimoni klien dan FAQ",
            "Call to action konsultasi"
        ]
    },
    
};

const projectModal = document.getElementById("project-modal");

function openProjectModal(id) {
    const data = projectData[id];
    if (!data || !projectModal) return;

    const img = document.getElementById("project-modal-img");
    img.src = data.image;
    img.alt = "Tampilan " + data.title;
    document.getElementById("project-modal-number").textContent = data.number ;
    document.getElementById("project-modal-category").textContent = data.category;
    document.getElementById("project-modal-title").textContent = data.title;
    document.getElementById("project-modal-desc").textContent = data.description;

    const meta = document.getElementById("project-modal-meta");
    meta.replaceChildren(...Object.entries(data.meta).map(([label, value]) => {
        const item = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        item.append(dt, dd);
        return item;
    }));

    const list = document.getElementById("project-modal-sections");
    list.replaceChildren(...data.sections.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
    }));

    projectModal.querySelector(".project-modal-inner").scrollTop = 0;
    projectModal.showModal();
    document.body.classList.add("modal-open");
}

if (projectModal) {
    document.querySelectorAll(".btn-view-project").forEach((btn) => {
        btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
    });

    projectModal.querySelector(".project-modal-close").addEventListener("click", () => projectModal.close());

    // Klik area gelap di luar kotak modal untuk menutup
    projectModal.addEventListener("click", (e) => {
        if (e.target === projectModal) projectModal.close();
    });

    // Tombol Esc sudah ditangani otomatis oleh <dialog>
    projectModal.addEventListener("close", () => document.body.classList.remove("modal-open"));
}

// ===== Carousel (Company Profile) =====
document.querySelectorAll(".carousel").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const slides = [...carousel.querySelectorAll(".carousel-slide")];
    const prevBtn = carousel.querySelector(".carousel-btn.prev");
    const nextBtn = carousel.querySelector(".carousel-btn.next");
    const dotsWrap = carousel.querySelector(".carousel-dots");
    if (!track || slides.length === 0) return;

    let index = 0;
    let autoplayId = null;

    // Buat titik (dots) sesuai jumlah slide
    const dots = slides.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Slide " + (i + 1));
        dot.addEventListener("click", () => { goTo(i); restartAutoplay(); });
        dotsWrap.appendChild(dot);
        return dot;
    });

    function goTo(i) {
        index = (i + slides.length) % slides.length; // berputar di awal/akhir
        track.style.transform = `translateX(${slides[0].offsetLeft - slides[index].offsetLeft}px)`;
        slides.forEach((s, n) => s.classList.toggle("is-active", n === index));
        dots.forEach((d, n) => d.setAttribute("aria-selected", n === index));
    }

    prevBtn.addEventListener("click", () => { goTo(index - 1); restartAutoplay(); });
    nextBtn.addEventListener("click", () => { goTo(index + 1); restartAutoplay(); });

    // Geser (swipe) di HP / drag di desktop
    let startX = null;
    track.addEventListener("pointerdown", (e) => { startX = e.clientX; });
    window.addEventListener("pointerup", (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) { goTo(index + (dx < 0 ? 1 : -1)); restartAutoplay(); }
    });

    // Autoplay tiap 5 detik, berhenti saat kursor di atas carousel
    function startAutoplay() {
        if (prefersReducedMotion.matches || autoplayId) return;
        autoplayId = setInterval(() => goTo(index + 1), 5000);
    }
    function stopAutoplay() { clearInterval(autoplayId); autoplayId = null; }
    function restartAutoplay() { stopAutoplay(); startAutoplay(); }

    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);

    // Posisi dihitung ulang saat ukuran layar berubah
    window.addEventListener("resize", () => goTo(index));

    goTo(0);
    startAutoplay();
});