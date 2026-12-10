const API_BASE = "https://portfolio-backend-qcjm.onrender.com/api";
const CACHE_PREFIX = "portfolio_cache_";

// Instant fallback data so visitors never wait on backend cold starts
const DEFAULT_DATA = {
    about: {
        bio: [
            "I am a developer with 3+ years of coding experience, focused on building and understanding modern web technologies, with a strong curiosity for how systems work at a deeper level. I enjoy exploring the logic behind applications, writing clean code, and continuously improving my technical skills.",
            "My core experience includes C, C++, HTML, CSS, and JavaScript, and I am currently working towards becoming a full-stack developer. I like turning ideas into functional and user-friendly web projects while keeping the code simple and efficient.",
            "I actively follow the latest technology trends, tools, and development practices because I believe staying updated is a key part of being a good developer.",
            "Currently, I am pursuing a BCA degree specializing in AI, ML, and Cloud Computing."
        ]
    },
    skills: [
        { name: "HTML5", icon: "fab fa-html5" },
        { name: "CSS3", icon: "fab fa-css3-alt" },
        { name: "Javascript", icon: "fab fa-js" },
        { name: "React.js", icon: "fab fa-react" },
        { name: "Node.js", icon: "fab fa-node-js" },
        { name: "Express.js", icon: "fas fa-server" },
        { name: "MongoDB", icon: "fas fa-database" },
        { name: "Python", icon: "fab fa-python" },
        { name: "Machine Learning", icon: "fas fa-brain" },
        { name: "MySQL", icon: "fas fa-database" },
        { name: "SQL", icon: "fas fa-database" },
        { name: "YOLO", icon: "fas fa-eye" },
        { name: "Git", icon: "fab fa-git-alt" },
        { name: "GIthub", icon: "fab fa-github" },
        { name: "FastAPI", icon: "fas fa-bolt" },
        { name: "REST API", icon: "fas fa-plug" }
    ],
    projects: [
        {
            title: "DevSearch – Personalized Learning Platform for CS Students",
            description: "Developed a personalized learning platform for computer science students featuring role-based learning paths, curated resources, project recommendations, and progress tracking to help developers build skills and achieve their career goals.",
            technology: [
                "React.js",
                "Vite",
                "JavaScript",
                "Tailwind CSS"
            ],
            github: "https://github.com/ahammedadil/Devsearch.git",
            liveDemo: "https://devsearch-sandy.vercel.app/",
            category: "Frontend",
            createdAt: "2026-12-10T14:17:31.069Z"
        },
        {
            title: "Personal Portfolio Website",
            description: "Developed a responsive full-stack portfolio website with a separate admin panel for content management. The website allows administrators to add, edit, and delete projects, skills, and personal information through a secure authentication system. The backend is built with Node.js, Express.js, and MongoDB, while the frontend is deployed separately for high performance.",
            technology: [
                "HTML5",
                "CSS3",
                "JavaScript",
                "Node.js",
                "Express.js",
                "MongoDB",
                "JWT Authentication",
                "REST API",
                "Git",
                "GitHub",
                "Vercel",
                "Render"
            ],
            github: "https://github.com/ahammedadil/portfolio-frontend",
            liveDemo: "https://ahammed-adil-personal-portfolio.vercel.app/",
            category: "Full Stack",
            createdAt: "2026-08-16T13:07:04.927Z"
        }
    ]
};

function readCache(key) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function writeCache(key, value) {
    try {
        localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
    } catch {
        // Ignore storage quota or private mode errors
    }
}

async function fetchWithTimeout(url, timeoutMs = 35000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function renderAbout(about) {
    const aboutContent = document.getElementById("about-content");
    if (!aboutContent || !about || !Array.isArray(about.bio)) return;

    aboutContent.innerHTML = about.bio
        .map((paragraph) => `<p>${paragraph}</p>`)
        .join("");
}

function renderSkills(skills) {
    const skillsWrapper = document.getElementById("skills-wrapper");
    if (!skillsWrapper || !Array.isArray(skills)) return;

    skillsWrapper.innerHTML = skills
        .map(
            (skill) => `
                <div class="skill-item glass-card">
                    <i class="${skill.icon}"></i>
                    <span>${skill.name}</span>
                </div>
            `
        )
        .join("");
}

function renderProjects(projects) {
    const projectsGrid = document.getElementById("projects-grid");
    if (!projectsGrid || !Array.isArray(projects)) return;

    // Show newest projects first (by createdAt descending, fallback to reverse insertion order)
    const sortedProjects = [...projects].reverse().sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
    });

    projectsGrid.innerHTML = sortedProjects
        .map(
            (project) => `
                <div class="project-card glass-card">
                    <div class="project-info">
                        <div class="project-badges">
                            <span class="category-badge">${project.category}</span>
                        </div>
                        <h3>${project.title}</h3>
                        <p>${project.description || "No description available."}</p>
                        <div class="project-tech">
                            ${(project.technology || [])
                                .map((tech) => `<span>${tech}</span>`)
                                .join("")}
                        </div>
                        <div class="project-links" style="display:flex; gap:1rem; margin-top:auto;">
                            <a href="${project.liveDemo}" class="btn primary-btn small" target="_blank" rel="noopener noreferrer">
                                View Live Site
                            </a>
                            <a href="${project.github}" class="btn secondary-btn small" target="_blank" rel="noopener noreferrer">
                                <i class="fab fa-github"></i>
                                GitHub Repo
                            </a>
                        </div>
                    </div>
                </div>
            `
        )
        .join("");
}

async function loadSection({ key, endpoint, fallback, render }) {
    const cached = readCache(key);
    const initialData = cached || fallback;
    render(initialData);

    try {
        const freshData = await fetchWithTimeout(`${API_BASE}/${endpoint}`);
        if (JSON.stringify(freshData) !== JSON.stringify(initialData)) {
            render(freshData);
        }
        writeCache(key, freshData);
    } catch (error) {
        console.warn(`Background sync skipped for ${key}:`, error.message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Mobile Menu Toggle
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    const navItems = document.querySelectorAll(".nav-links li a");

    if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
            navLinks.classList.toggle("nav-active");
            const icon = hamburger.querySelector("i");
            if (navLinks.classList.contains("nav-active")) {
                icon.classList.remove("fa-bars");
                icon.classList.add("fa-times");
            } else {
                icon.classList.remove("fa-times");
                icon.classList.add("fa-bars");
            }
        });

        navItems.forEach((item) => {
            item.addEventListener("click", () => {
                if (navLinks.classList.contains("nav-active")) {
                    navLinks.classList.remove("nav-active");
                    const icon = hamburger.querySelector("i");
                    icon.classList.remove("fa-times");
                    icon.classList.add("fa-bars");
                }
            });
        });
    }

    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("section-visible");
                    obs.unobserve(entry.target);
                }
            });
        },
        { root: null, rootMargin: "60px 0px", threshold: 0.01 }
    );

    document.querySelectorAll(".section-hidden").forEach((section) => {
        observer.observe(section);
    });

    // Active Navigation Link Highlighting & Sticky Navbar (throttled with rAF)
    const sectionsToTrack = document.querySelectorAll("section");
    const navAnchors = document.querySelectorAll(".nav-links a");
    const navbar = document.querySelector(".navbar");
    let scrollTicking = false;

    window.addEventListener(
        "scroll",
        () => {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(() => {
                let current = "";
                const scrollPos = window.scrollY;

                sectionsToTrack.forEach((section) => {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.clientHeight;
                    if (scrollPos >= sectionTop - sectionHeight / 3) {
                        current = section.getAttribute("id");
                    }
                });

                navAnchors.forEach((a) => {
                    a.classList.remove("active");
                    if (current && a.getAttribute("href").includes(current)) {
                        a.classList.add("active");
                    }
                });

                if (navbar) {
                    if (scrollPos > 50) {
                        navbar.style.background = "rgba(3, 10, 22, 0.9)";
                        navbar.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.5)";
                    } else {
                        navbar.style.background = "rgba(3, 10, 22, 0.6)";
                        navbar.style.boxShadow = "none";
                    }
                }
                scrollTicking = false;
            });
        },
        { passive: true }
    );

    // Contact Form Submission
    const form = document.querySelector(".contact-form");
    const popup = document.getElementById("confirmation-popup");
    const closePopupBtn = document.getElementById("close-popup");

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector(".submit-btn");
            const originalText = submitBtn ? submitBtn.textContent : "Send Message";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Sending...";
            }

            const formData = {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                message: document.getElementById("message").value
            };

            try {
                const response = await fetch(`${API_BASE}/contact`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    popup.classList.add("active");
                    form.reset();
                } else {
                    alert("Failed to send message.");
                }
            } catch (error) {
                console.error(error);
                alert("Server error. Please try again in a moment.");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        });
    }

    if (closePopupBtn && popup) {
        closePopupBtn.addEventListener("click", () => {
            popup.classList.remove("active");
        });

        popup.addEventListener("click", (e) => {
            if (e.target === popup) {
                popup.classList.remove("active");
            }
        });
    }

    // Render instantly from cache/fallback and sync with backend in parallel
    Promise.allSettled([
        loadSection({
            key: "about",
            endpoint: "about",
            fallback: DEFAULT_DATA.about,
            render: renderAbout
        }),
        loadSection({
            key: "skills",
            endpoint: "skills",
            fallback: DEFAULT_DATA.skills,
            render: renderSkills
        }),
        loadSection({
            key: "projects",
            endpoint: "projects",
            fallback: DEFAULT_DATA.projects,
            render: renderProjects
        })
    ]);
});
