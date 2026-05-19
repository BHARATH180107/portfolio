/* ═══════════════════════════════════════════════════════════════════════════
   PORTFOLIO — Frontend Application Logic
   ═══════════════════════════════════════════════════════════════════════════ */

const API = "/api";

// ── DOM Helpers ─────────────────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ── State ───────────────────────────────────────────────────────────────────
let allSkills = [];
let allProjects = [];

// ═══════════════════════════════════════════════════════════════════════════
//  INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
    initCursorGlow();
    initNavbar();
    initTypewriter();
    initScrollReveal();
    initBackToTop();
    loadProfile();
    loadSkills();
    loadProjects();
    initContactForm();
    initStatCounters();
});

// ═══════════════════════════════════════════════════════════════════════════
//  CURSOR GLOW (desktop only)
// ═══════════════════════════════════════════════════════════════════════════
function initCursorGlow() {
    const glow = $("#cursor-glow");
    if (window.matchMedia("(pointer: fine)").matches) {
        document.addEventListener("mousemove", (e) => {
            glow.style.left = e.clientX + "px";
            glow.style.top = e.clientY + "px";
        });
    } else {
        glow.style.display = "none";
    }
}

// ═══════════════════════════════════════════════════════════════════════════
//  NAVBAR
// ═══════════════════════════════════════════════════════════════════════════
function initNavbar() {
    const navbar = $("#navbar");
    const toggle = $("#nav-toggle");
    const links = $("#nav-links");
    const navLinks = $$(".nav-link");

    // Scroll class
    window.addEventListener("scroll", () => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
    });

    // Mobile toggle
    toggle.addEventListener("click", () => {
        toggle.classList.toggle("open");
        links.classList.toggle("open");
    });

    // Close mobile menu on link click
    navLinks.forEach((link) =>
        link.addEventListener("click", () => {
            toggle.classList.remove("open");
            links.classList.remove("open");
        })
    );

    // Active link on scroll
    const sections = $$("section[id]");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    navLinks.forEach((l) => l.classList.remove("active"));
                    const active = $(`a.nav-link[data-section="${entry.target.id}"]`);
                    if (active) active.classList.add("active");
                }
            });
        },
        { threshold: 0.35 }
    );
    sections.forEach((sec) => observer.observe(sec));
}

// ═══════════════════════════════════════════════════════════════════════════
//  TYPEWRITER
// ═══════════════════════════════════════════════════════════════════════════
function initTypewriter() {
    const words = [
        "modern web apps.",
        "beautiful UIs.",
        "scalable backends.",
        "full-stack solutions.",
        "digital experiences.",
    ];
    const el = $("#typewriter-text");
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentWord = words[wordIndex];
        if (isDeleting) {
            el.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            el.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 80;

        if (!isDeleting && charIndex === currentWord.length) {
            speed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            speed = 400;
        }

        setTimeout(type, speed);
    }

    type();
}

// ═══════════════════════════════════════════════════════════════════════════
//  SCROLL REVEAL
// ═══════════════════════════════════════════════════════════════════════════
function initScrollReveal() {
    const reveals = $$(".reveal-up, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );
    reveals.forEach((el) => observer.observe(el));
}

// ═══════════════════════════════════════════════════════════════════════════
//  STAT COUNTERS
// ═══════════════════════════════════════════════════════════════════════════
function initStatCounters() {
    const counters = $$(".stat-number[data-count]");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.5 }
    );
    counters.forEach((c) => observer.observe(c));
}

function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1500;
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
    }

    requestAnimationFrame(step);
}

// ═══════════════════════════════════════════════════════════════════════════
//  BACK TO TOP
// ═══════════════════════════════════════════════════════════════════════════
function initBackToTop() {
    const btn = $("#back-to-top");
    window.addEventListener("scroll", () => {
        btn.classList.toggle("visible", window.scrollY > 600);
    });
    btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// ═══════════════════════════════════════════════════════════════════════════
//  LOAD PROFILE DATA
// ═══════════════════════════════════════════════════════════════════════════
async function loadProfile() {
    try {
        const res = await fetch(`${API}/profile`);
        const profile = await res.json();

        if (profile.name) {
            $("#hero-name").textContent = profile.name;
        }
        if (profile.bio) {
            $("#hero-description").textContent = profile.bio;
            $("#about-bio").textContent = profile.bio;
        }
        if (profile.email) {
            $("#about-email").textContent = profile.email;
            $("#contact-email").textContent = profile.email;
        }
        if (profile.location) {
            $("#about-location").textContent = profile.location;
            $("#contact-location").textContent = profile.location;
        }
        if (profile.github) {
            $("#social-github").href = profile.github;
        }
        if (profile.linkedin) {
            $("#social-linkedin").href = profile.linkedin;
        }
        if (profile.twitter) {
            $("#social-twitter").href = profile.twitter;
        }
    } catch (err) {
        console.warn("Could not load profile:", err);
    }
}

// ═══════════════════════════════════════════════════════════════════════════
//  LOAD SKILLS
// ═══════════════════════════════════════════════════════════════════════════
async function loadSkills() {
    try {
        const res = await fetch(`${API}/skills`);
        allSkills = await res.json();
        renderSkills("all");
        initSkillFilters();
    } catch (err) {
        console.warn("Could not load skills:", err);
    }
}

function renderSkills(filter) {
    const grid = $("#skills-grid");
    const filtered = filter === "all" ? allSkills : allSkills.filter((s) => s.category === filter);

    grid.innerHTML = filtered
        .map(
            (skill) => `
    <div class="skill-card reveal-up" data-category="${skill.category}">
      <div class="skill-icon"><i class="${skill.icon_class}"></i></div>
      <div class="skill-name">${skill.name}</div>
      <div class="skill-bar-track">
        <div class="skill-bar-fill" data-level="${skill.level}"></div>
      </div>
      <div class="skill-level">${skill.level}%</div>
    </div>
  `
        )
        .join("");

    // Animate skill bars
    requestAnimationFrame(() => {
        grid.querySelectorAll(".skill-bar-fill").forEach((bar) => {
            setTimeout(() => {
                bar.style.width = bar.dataset.level + "%";
            }, 100);
        });
    });

    // Re-init reveal for new items
    initScrollReveal();
}

function initSkillFilters() {
    const btns = $$(".skills-filter .filter-btn");
    btns.forEach((btn) =>
        btn.addEventListener("click", () => {
            btns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderSkills(btn.dataset.filter);
        })
    );
}

// ═══════════════════════════════════════════════════════════════════════════
//  LOAD PROJECTS
// ═══════════════════════════════════════════════════════════════════════════
async function loadProjects() {
    try {
        const res = await fetch(`${API}/projects`);
        allProjects = await res.json();
        renderProjects("all");
        initProjectFilters();
    } catch (err) {
        console.warn("Could not load projects:", err);
    }
}

function getCategoryIcon(category) {
    const icons = {
        fullstack: "fas fa-layer-group",
        web: "fas fa-globe",
        ai: "fas fa-brain",
        mobile: "fas fa-mobile-alt",
    };
    return icons[category] || "fas fa-code";
}

function renderProjects(filter) {
    const grid = $("#projects-grid");
    const filtered = filter === "all" ? allProjects : allProjects.filter((p) => p.category === filter);

    grid.innerHTML = filtered
        .map(
            (project) => `
    <div class="project-card reveal-up" data-category="${project.category}">
      <div class="project-image">
        <div class="project-image-icon"><i class="${getCategoryIcon(project.category)}"></i></div>
        <div class="project-overlay">
          ${project.live_url ? `<a href="${project.live_url}" target="_blank" class="project-overlay-btn" aria-label="Live demo"><i class="fas fa-external-link-alt"></i></a>` : ""}
          ${project.github_url ? `<a href="${project.github_url}" target="_blank" class="project-overlay-btn" aria-label="Source code"><i class="fab fa-github"></i></a>` : ""}
        </div>
      </div>
      <div class="project-body">
        <span class="project-category">${project.category}</span>
        <h3 class="project-title">${project.title}</h3>
        <p class="project-desc">${project.description}</p>
        <div class="project-tech">
          ${project.tech_stack
                    .split(",")
                    .map((t) => `<span class="tech-tag">${t.trim()}</span>`)
                    .join("")}
        </div>
      </div>
    </div>
  `
        )
        .join("");

    initScrollReveal();
}

function initProjectFilters() {
    const btns = $$(".projects-filter .filter-btn");
    btns.forEach((btn) =>
        btn.addEventListener("click", () => {
            btns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderProjects(btn.dataset.filter);
        })
    );
}

// ═══════════════════════════════════════════════════════════════════════════
//  CONTACT FORM
// ═══════════════════════════════════════════════════════════════════════════
function initContactForm() {
    const form = $("#contact-form");
    const status = $("#form-status");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = $("#form-submit");
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
        status.textContent = "";
        status.className = "form-status";

        try {
            const data = {
                name: $("#form-name").value.trim(),
                email: $("#form-email").value.trim(),
                subject: $("#form-subject").value.trim(),
                message: $("#form-message").value.trim(),
            };

            const res = await fetch(`${API}/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to send message");

            status.textContent = "✓ Message sent successfully! I'll get back to you soon.";
            status.classList.add("success");
            form.reset();
        } catch (err) {
            status.textContent = "✕ Something went wrong. Please try again.";
            status.classList.add("error");
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            setTimeout(() => {
                status.textContent = "";
                status.className = "form-status";
            }, 5000);
        }
    });
}
