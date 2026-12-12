// Mobile menu
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open);
  });

  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Reveal animations on scroll
const revealEls = Array.from(document.querySelectorAll(".reveal"));

function revealElement(el, i) {
  setTimeout(() => el.classList.add("visible"), Math.min(i, 6) * 100);
}

function revealFallback() {
  revealEls.forEach((el, i) => {
    if (el.classList.contains("visible")) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      revealElement(el, i);
    }
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = revealEls.indexOf(entry.target);
        revealElement(entry.target, index);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -60px 0px" });

  setTimeout(() => {
    revealEls.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        revealElement(el, i);
        revealObserver.unobserve(el);
      } else {
        revealObserver.observe(el);
      }
    });
  }, 300);

  window.addEventListener("scroll", revealFallback, { passive: true });
} else {
  setTimeout(revealFallback, 300);
  window.addEventListener("scroll", revealFallback, { passive: true });
}

// ============ LEGACY GALLERY ============
const gallery = document.getElementById("gallery");
const galleryContent = document.getElementById("galleryContent");
const galleryClose = document.getElementById("galleryClose");
const galleryScrollTop = document.getElementById("galleryScrollTop");
const galleryScrollDown = document.getElementById("galleryScrollDown");
const galleryProgressBar = document.getElementById("galleryProgressBar");

let savedScrollY = 0;

function openGallery(imgs) {
  if (!galleryContent) return;
  galleryContent.innerHTML = "";
  imgs.forEach((src) => {
    const img = document.createElement("img");
    img.src = src.trim();
    img.alt = "Project work";
    img.className = "gallery-image";
    galleryContent.appendChild(img);
  });
  savedScrollY = window.scrollY;
  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.width = "100%";
  if (gallery) {
    gallery.classList.add("open");
    gallery.setAttribute("aria-hidden", "false");
    gallery.scrollTop = 0;
  }
  if (typeof updateProgress === "function") updateProgress();
  if (typeof updateScrollButtons === "function") updateScrollButtons();
}

function closeGallery() {
  if (gallery) {
    gallery.classList.remove("open");
    gallery.setAttribute("aria-hidden", "true");
  }
  if (galleryContent) galleryContent.innerHTML = "";
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, savedScrollY);
}

function updateProgress() {
  if (!gallery || !galleryProgressBar) return;
  const max = gallery.scrollHeight - gallery.clientHeight;
  const pct = max > 0 ? (gallery.scrollTop / max) * 100 : 0;
  galleryProgressBar.style.width = pct + "%";
}

function updateScrollButtons() {
  if (!gallery || !galleryScrollTop || !galleryScrollDown) return;
  if (gallery.scrollTop > 200) galleryScrollTop.style.display = "flex";
  else galleryScrollTop.style.display = "none";
  if (gallery.scrollTop < 100) galleryScrollDown.classList.remove("hidden");
  else galleryScrollDown.classList.add("hidden");
}

if (gallery) {
  gallery.addEventListener("scroll", () => {
    updateProgress();
    updateScrollButtons();
  });
}

if (galleryClose) {
  galleryClose.addEventListener("click", closeGallery);
}
if (galleryScrollTop) {
  galleryScrollTop.addEventListener("click", () => gallery.scrollTo({ top: 0, behavior: "smooth" }));
}
if (galleryScrollDown) {
  galleryScrollDown.addEventListener("click", () => {
    const first = galleryContent.querySelector(".gallery-image");
    if (first) gallery.scrollTo({ top: first.offsetHeight + 12, behavior: "smooth" });
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && gallery && gallery.classList.contains("open")) closeGallery();
});

// ============ PROJECT DETAIL MODAL ============
const projectDetail = document.getElementById("projectDetail");
const projectDetailInner = document.getElementById("projectDetailInner");
const projectDetailClose = document.getElementById("projectDetailClose");

// Fullscreen image view element
const projectImageView = document.createElement("div");
projectImageView.className = "project-image-view";
projectImageView.innerHTML = `
  <button class="project-image-view-close" aria-label="Close image">×</button>
  <img src="" alt="" />
  <div class="img-caption"></div>
`;
document.body.appendChild(projectImageView);
const projectImageViewImg = projectImageView.querySelector("img");
const projectImageViewCaption = projectImageView.querySelector(".img-caption");
const projectImageViewClose = projectImageView.querySelector(".project-image-view-close");

let detailSavedScrollY = 0;

function openProjectDetail(project) {
  const html = buildProjectDetailHTML(project);
  if (!html) return;

  projectDetailInner.innerHTML = html;
  detailSavedScrollY = window.scrollY;
  document.body.style.position = "fixed";
  document.body.style.top = `-${detailSavedScrollY}px`;
  document.body.style.width = "100%";
  projectDetail.classList.add("open");
  projectDetail.setAttribute("aria-hidden", "false");

  attachGalleryHandlers(project);
}

function buildProjectDetailHTML(project) {
  switch (project) {
    case "memoir":
      return `
        <header class="project-detail-header">
          <span class="project-tag tag-blue">UI/UX Design Prototype</span>
          <h2>MEMOIR – Your Memories, Preserved</h2>
          <div class="detail-meta">
            <span>🎨 Role: UI/UX Designer</span>
            <span>🛠 Tools: Figma (AI-assisted design)</span>
            <span>📱 Type: Mobile App Prototype</span>
          </div>
        </header>
        <section class="project-detail-section">
          <h3>Project Overview</h3>
          <p>MEMOIR is a digital legacy platform designed to help people preserve their personal memories, life stories, and reflections in a secure, private space. The app allows users to create a lasting digital memoir with controlled access for designated loved ones, ensuring precious memories are passed down with intention and privacy.</p>
        </section>
        <section class="project-detail-section">
          <h3>Design Objectives</h3>
          <ul>
            <li>Create an intuitive, emotionally resonant interface for memory preservation</li>
            <li>Design a trustworthy, privacy-first experience with granular access controls</li>
            <li>Develop an AI-assisted Q&A interface for interactive memory exploration</li>
            <li>Build a legacy access system with time-based and permission-based controls</li>
            <li>Maintain visual warmth and elegance appropriate for personal legacy content</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Design Contributions</h3>
          <ul>
            <li>End-to-end UI/UX design for 5 core screens: Dashboard, Diary Editor, Legacy Access Policy, AI Q&A Interface, and Privacy/Access Restricted screen</li>
            <li>User flow mapping for memory creation, organization, and legacy transfer</li>
            <li>Interaction design for AI-powered memory querying and conversational interface</li>
            <li>Privacy-first access control design with visual feedback for restricted content</li>
            <li>Design system creation: color palette, typography, component library in Figma</li>
            <li>AI-assisted design workflow using Figma AI for rapid iteration and component generation</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Tools & Process</h3>
          <p>Designed in Figma with AI-assisted design features for rapid prototyping, component generation, and design system creation. The prototype demonstrates core user flows for a mobile-first experience.</p>
          <p style="margin-top: 12px;"><strong>Note:</strong> This is a UI/UX design prototype, not a fully developed application.</p>
        </section>
        <section class="project-detail-section">
          <h3>Screen Gallery</h3>
          <div class="project-gallery" id="memoirGallery">
            <article class="gallery-item" data-src="assets/memoir-dashboard.png.png" data-caption="Dashboard – Overview of memories, quick actions, and memory timeline">
              <img class="gallery-item-image" src="assets/memoir-dashboard.png.png" alt="MEMOIR Dashboard" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>1. Dashboard</h4>
                <p>Overview of memories, quick actions, and memory timeline for easy navigation.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/memoir-diary-editor.png.png" data-caption="Diary Editor – Rich text editor for creating and formatting memory entries">
              <img class="gallery-item-image" src="assets/memoir-diary-editor.png.png" alt="MEMOIR Diary Editor" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>2. Diary Editor</h4>
                <p>Rich text editor for creating and formatting memory entries with media support.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/memoir-legacy-policy.png.png" data-caption="Legacy Access Policy – Configure who can access memories and when">
              <img class="gallery-item-image" src="assets/memoir-legacy-policy.png.png" alt="MEMOIR Legacy Access Policy" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>3. Legacy Access Policy</h4>
                <p>Configure who can access memories and when with time-based permissions.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/memoir-ai.png.png" data-caption="Memoir AI – Conversational Q&A interface for exploring memories">
              <img class="gallery-item-image" src="assets/memoir-ai.png.png" alt="MEMOIR AI Q&A Interface" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>4. Memoir AI – Q&A Interface</h4>
                <p>Conversational interface for loved ones to explore memories through natural questions.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/memoir-access-restricted.png.png" data-caption="Access Restricted – Privacy interface shown when content is not yet accessible">
              <img class="gallery-item-image" src="assets/memoir-access-restricted.png.png" alt="MEMOIR Access Restricted" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>5. Access Restricted – Privacy Interface</h4>
                <p>Elegant restricted view shown when content is not yet accessible per legacy policy.</p>
              </div>
            </article>
          </div>
        </section>
      `;
    case "graphic-design":
      return `
        <header class="project-detail-header">
          <span class="project-tag tag-blue">Graphic Design / Creative Work</span>
          <h2>Custom ID Designs & Birthday Cards</h2>
          <div class="detail-meta">
            <span>🎨 Role: Designer & Seller</span>
            <span>🛠 Tools: Canva</span>
            <span>📦 Type: Print & Digital Design</span>
          </div>
        </header>
        <section class="project-detail-section">
          <h3>Project Overview</h3>
          <p>Custom-designed identification cards and personalized birthday cards created and sold as creative commissions. Each piece is tailored to the client's personality, interests, and occasion — blending typography, illustration, and layout into a cohesive design.</p>
        </section>
        <section class="project-detail-section">
          <h3>Design Highlights</h3>
          <ul>
            <li>Custom typography and layout for ID card formats</li>
            <li>Illustrated birthday cards with personalized themes</li>
            <li>Color palette selection matched to recipient preferences</li>
            <li>Print-ready file preparation and quality control</li>
            <li>Client collaboration from concept to final delivery</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Tools & Process</h3>
          <p>Designed in Canva using a mix of templates and custom elements. Worked directly with clients to gather requirements, iterate on concepts, and deliver print-ready files.</p>
        </section>
        <section class="project-detail-section">
          <h3>Work Gallery</h3>
          <div class="project-gallery" id="graphicDesignGallery">
            <article class="gallery-item" data-src="assets/project-ids1.png" data-caption="Custom ID Design 1 – Personalized identification card">
              <img class="gallery-item-image" src="assets/project-ids1.png" alt="Custom ID Design 1" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>1. Custom ID Design 1</h4>
                <p>Personalized identification card with custom layout and typography.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/project-ids2.png" data-caption="Custom ID Design 2 – Alternate style">
              <img class="gallery-item-image" src="assets/project-ids2.png" alt="Custom ID Design 2" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>2. Custom ID Design 2</h4>
                <p>Alternate ID card style with different color scheme and layout.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/project-ids3.png" data-caption="Birthday Card Design – Personalized celebration card">
              <img class="gallery-item-image" src="assets/project-ids3.png" alt="Birthday Card Design" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>3. Birthday Card Design</h4>
                <p>Custom birthday card with personalized illustration and message.</p>
              </div>
            </article>
            <article class="gallery-item" data-src="assets/project-ids4.png" data-caption="Additional Design – Creative variation">
              <img class="gallery-item-image" src="assets/project-ids4.png" alt="Additional Design" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>4. Additional Design</h4>
                <p>Creative variation showcasing different design approaches.</p>
              </div>
            </article>
          </div>
        </section>
      `;
    case "qa-testing":
      return `
        <header class="project-detail-header">
          <span class="project-tag tag-pink">Academic Project / Quality Assurance</span>
          <h2>SorSU Scheduling System – QA Testing</h2>
          <div class="detail-meta">
            <span>🧪 Role: QA Tester / Test Case Documentation</span>
            <span>🎓 Category: Academic Project / Quality Assurance</span>
            <span>📋 68 Test Cases</span>
          </div>
        </header>
        <section class="project-detail-section">
          <h3>Project Overview</h3>
          <p>Prepared structured test case documentation for the SorSU Scheduling System, covering its functional features, validation, user access, and system behavior.</p>
        </section>
        <section class="project-detail-section">
          <h3>Project Highlights</h3>
          <ul>
            <li>68 documented test cases.</li>
            <li>Test scenarios and preconditions.</li>
            <li>Step-by-step test procedures.</li>
            <li>Expected results.</li>
            <li>Coverage of authentication, user management, faculty load, curriculum, programs, rooms, scheduling, and other system modules.</li>
            <li>8 documented penetration testing scenarios.</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Test Case Preview</h3>
          <div class="project-gallery" id="qaGallery">
            <article class="gallery-item" data-src="assets/qa-test-case-preview.png" data-caption="QA Test Case Preview – SorSU Scheduling System test case documentation">
              <img class="gallery-item-image" src="assets/qa-test-case-preview.png" alt="SorSU Scheduling System QA test case preview" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>QA Test Case Preview</h4>
                <p>Screenshot of the SorSU Scheduling System test case documentation. Click to enlarge.</p>
              </div>
            </article>
          </div>
        </section>
        <section class="project-detail-section">
          <h3>Documentation</h3>
          <p>View the original test case document containing the 68 documented test cases.</p>
          <p style="margin-top: 16px;">
            <a href="assets/qa-test-cases.docx" download="SorSU_Scheduling_TestCases.docx" class="btn btn-primary">📄 View QA Documentation</a>
          </p>
          <p style="margin-top: 18px;"><strong>Note:</strong> This page presents prepared QA test case documentation. The completed test execution results document was not included, so this should be understood as documented test case preparation rather than proof that all tests were executed successfully.</p>
        </section>
      `;
    case "ojt":
      return `
        <header class="project-detail-header">
          <span class="project-tag tag-blue">Professional Experience</span>
          <h2>On-the-Job Training (OJT)</h2>
          <div class="detail-meta">
            <span>🏢 Organization: Provincial Treasurer's Office (PTO)</span>
            <span>📍 Location: Capitol, Sorsogon</span>
            <span>📄 Recognition: Certificate of Completion</span>
          </div>
        </header>
        <section class="project-detail-section">
          <h3>Project Overview</h3>
          <p>Completed On-the-Job Training at the Provincial Treasurer's Office (PTO), Capitol, Sorsogon, under the SOPRECCO assignment. Gained practical workplace experience involving administrative tasks, physical record cards used for recording loan-related information, loan check preparation, and documentation for submission to Philippine National Bank (PNB).</p>
        </section>
        <section class="project-detail-section">
          <h3>Experience and Responsibilities</h3>
          <ul>
            <li>Used physical record cards to record and organize loan-related information.</li>
            <li>Assisted with writing and preparing loan checks.</li>
            <li>Assisted with loan-related documentation for submission to PNB.</li>
            <li>Gained experience in office documentation and record-keeping.</li>
            <li>Developed organizational skills, attention to detail, and workplace communication.</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Tools and Materials</h3>
          <ul>
            <li>Physical record cards</li>
            <li>Loan-related documents</li>
            <li>Check documentation</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>OJT Photo</h3>
          <div class="project-gallery" id="ojtGallery">
            <article class="gallery-item" data-src="assets/project-ojt.jpeg" data-caption="On-the-Job Training – Provincial Treasurer's Office (PTO), Capitol, Sorsogon (SOPRECCO assignment)">
              <img class="gallery-item-image" src="assets/project-ojt.jpeg" alt="On-the-Job Training at Provincial Treasurer's Office" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>Provincial Treasurer's Office (PTO)</h4>
                <p>On-the-Job Training at Capitol, Sorsogon — SOPRECCO assignment. Click to enlarge.</p>
              </div>
            </article>
          </div>
        </section>
      `;
    case "redcross":
      return `
        <header class="project-detail-header">
          <span class="project-tag tag-pink">Volunteer / Community</span>
          <h2>Red Cross Involvement</h2>
          <div class="detail-meta">
            <span>🏢 Organization: Philippine Red Cross</span>
            <span>🎯 Role: Training Participant</span>
            <span>📅 Date: October 25–27, 2025</span>
          </div>
        </header>
        <section class="project-detail-section">
          <h3>Project Overview</h3>
          <p>Participated in a three-day, two-night Red Cross training program. The experience provided an opportunity to attend training sessions, participate in activities, and gain exposure to community involvement and humanitarian preparedness.</p>
        </section>
        <section class="project-detail-section">
          <h3>Details</h3>
          <ul>
            <li>Participated in a three-day, two-night training program.</li>
            <li>Attended Red Cross training sessions and group activities.</li>
            <li>Gained experience in community-focused training.</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Training Details</h3>
          <ul>
            <li><strong>Organization:</strong> Philippine Red Cross</li>
            <li><strong>Training Date:</strong> October 25–27, 2025</li>
            <li><strong>Duration:</strong> 3 Days and 2 Nights</li>
            <li><strong>Role:</strong> Training Participant</li>
          </ul>
        </section>
        <section class="project-detail-section">
          <h3>Training Photo</h3>
          <div class="project-gallery" id="redcrossGallery">
            <article class="gallery-item" data-src="assets/project-redcross.jpeg" data-caption="Red Cross Involvement – Philippine Red Cross Training Program">
              <img class="gallery-item-image" src="assets/project-redcross.jpeg" alt="Red Cross Involvement" loading="lazy" />
              <div class="gallery-item-caption">
                <h4>Red Cross Training</h4>
                <p>Philippine Red Cross – Community Training Program, October 25–27, 2025.</p>
              </div>
            </article>
          </div>
        </section>
      `;
    default:
      return null;
  }
}

function attachGalleryHandlers(project) {
  if (project === "memoir") {
    const galleryEl = document.getElementById("memoirGallery");
    if (!galleryEl) return;
    galleryEl.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        openProjectImageView(src, caption);
      });
    });
  } else if (project === "graphic-design") {
    const galleryEl = document.getElementById("graphicDesignGallery");
    if (!galleryEl) return;
    galleryEl.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        openProjectImageView(src, caption);
      });
    });
  } else if (project === "redcross") {
    const galleryEl = document.getElementById("redcrossGallery");
    if (!galleryEl) return;
    galleryEl.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        openProjectImageView(src, caption);
      });
    });
  } else if (project === "ojt") {
    const galleryEl = document.getElementById("ojtGallery");
    if (!galleryEl) return;
    galleryEl.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        openProjectImageView(src, caption);
      });
    });
  } else if (project === "qa-testing") {
    const galleryEl = document.getElementById("qaGallery");
    if (!galleryEl) return;
    galleryEl.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        openProjectImageView(src, caption);
      });
    });
  }
}

function closeProjectDetail() {
  projectDetail.classList.remove("open");
  projectDetail.setAttribute("aria-hidden", "true");
  projectDetailInner.innerHTML = "";
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, detailSavedScrollY);
}

function openProjectImageView(src, caption) {
  projectImageViewImg.src = src;
  projectImageViewImg.alt = caption;
  projectImageViewCaption.textContent = caption;
  projectImageView.classList.add("open");
  projectImageView.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeProjectImageView() {
  projectImageView.classList.remove("open");
  projectImageView.setAttribute("aria-hidden", "true");
  projectImageViewImg.src = "";
  projectImageViewCaption.textContent = "";
  document.body.style.overflow = "";
}

if (projectDetailClose) {
  projectDetailClose.addEventListener("click", closeProjectDetail);
}

projectImageViewClose.addEventListener("click", closeProjectImageView);
projectImageView.addEventListener("click", (e) => {
  if (e.target === projectImageView) closeProjectImageView();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (projectImageView.classList.contains("open")) {
      closeProjectImageView();
    } else if (projectDetail && projectDetail.classList.contains("open")) {
      closeProjectDetail();
    } else if (gallery && gallery.classList.contains("open")) {
      closeGallery();
    }
  }
});

// ============ PROJECT CARD CLICK HANDLERS ============
document.querySelectorAll(".project-card, .view-work").forEach((el) => {
  el.addEventListener("click", (e) => {
    const card = el.closest(".project-card");
    if (!card) return;
    const project = card.dataset.project;
    if (project) {
      e.preventDefault();
      e.stopPropagation();
      openProjectDetail(project);
    }
  });
});

// ============ NAVIGATION SCROLL EFFECTS ============
const nav = document.querySelector(".nav");
let lastScroll = 0;
let hideTimer = null;

if (nav) {
  function showNav() {
    nav.classList.add("visible");
    clearTimeout(hideTimer);
  }

  function hideNav() {
    nav.classList.remove("visible");
  }

  window.addEventListener("scroll", () => {
    const current = window.scrollY;
    if (current > lastScroll && current > 72) {
      hideNav();
    } else if (current < lastScroll || current <= 72) {
      showNav();
    }
    lastScroll = current;
  });

  let topHover = false;
  document.addEventListener("mousemove", (e) => {
    if (e.clientY <= 25) {
      if (!topHover) { topHover = true; showNav(); }
    } else if (topHover) {
      topHover = false;
      hideTimer = setTimeout(() => {
        if (window.scrollY > 72) hideNav();
      }, 400);
    }
  });

  nav.addEventListener("mouseenter", () => {
    clearTimeout(hideTimer);
    showNav();
  });

  nav.addEventListener("mouseleave", () => {
    hideTimer = setTimeout(() => {
      if (window.scrollY > 72) hideNav();
    }, 400);
  });

  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      showNav();
      setTimeout(() => { if (window.scrollY > 72) hideNav(); }, 600);
    });
  });

  if (window.matchMedia("(hover: none)").matches) {
    document.addEventListener("touchstart", (e) => {
      if (e.touches[0].clientY <= 40) showNav();
    }, { passive: true });
  }

  showNav();
}

// ============ ACTIVE NAV LINK ============
const navLinksList = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinksList.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        }
      });
    },
    { threshold: 0.5 }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));
}

if (window.scrollY === 0) {
  const homeLink = document.querySelector('.nav-links a[href="#home"]');
  if (homeLink) homeLink.classList.add("active");
}

// ============ BACKGROUND MUSIC PLAYER ============
(function () {
  const audio = document.getElementById("bgMusic");
  const toggleBtn = document.getElementById("musicToggle");
  const icon = document.getElementById("musicIcon");
  const muteBtn = document.getElementById("musicMute");
  const volumeSlider = document.getElementById("musicVolume");

  if (!audio || !toggleBtn || !icon || !muteBtn || !volumeSlider) return;

  let lastVolume = 0.5;

  audio.volume = 0.5;

  function updateIcon() {
    if (audio.paused) {
      icon.textContent = "▶";
      icon.classList.remove("playing");
      toggleBtn.setAttribute("aria-label", "Play background music");
    } else {
      icon.textContent = "❚❚";
      icon.classList.add("playing");
      toggleBtn.setAttribute("aria-label", "Pause background music");
    }
  }

  function updateMuteIcon() {
    if (audio.muted || audio.volume === 0) {
      muteBtn.textContent = "🔇";
      muteBtn.setAttribute("aria-label", "Unmute");
    } else if (audio.volume < 0.5) {
      muteBtn.textContent = "🔉";
      muteBtn.setAttribute("aria-label", "Mute");
    } else {
      muteBtn.textContent = "🔊";
      muteBtn.setAttribute("aria-label", "Mute");
    }
  }

  toggleBtn.addEventListener("click", function () {
    if (audio.paused) {
      audio.play().catch(function () {});
    } else {
      audio.pause();
    }
  });

  audio.addEventListener("play", updateIcon);
  audio.addEventListener("pause", updateIcon);

  muteBtn.addEventListener("click", function () {
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      const v = lastVolume > 0 ? lastVolume : 0.5;
      audio.volume = v;
      volumeSlider.value = Math.round(v * 100);
    } else {
      lastVolume = audio.volume;
      audio.muted = true;
    }
    updateMuteIcon();
  });

  volumeSlider.addEventListener("input", function () {
    const v = volumeSlider.value / 100;
    audio.volume = v;
    audio.muted = false;
    if (v > 0) lastVolume = v;
    updateMuteIcon();
  });

  updateIcon();
  updateMuteIcon();
})();
