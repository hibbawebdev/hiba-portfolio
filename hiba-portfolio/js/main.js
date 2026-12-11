/**
 * Hiba's Creative Portfolio — Main Interactive Script
 * Powers the calligraphic SVG scroll signature, reveal choreography,
 * project modals, CV download, custom cursor, and SweetAlert2 validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderState();
  initScrollSignatureLine();
  initCustomCursor();
  initScrollRevealAndSkillRings();
  initProjectShowcase();
  initServiceQuickFill();
  initDownloadCv();
  initContactForm();
  updateFooterYear();
});

/* ==========================================================================
   1. STICKY HEADER ELEVATION
   ========================================================================== */
function initHeaderState() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const toggleScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

/* ==========================================================================
   2. UNIQUE ARTISTIC CURVED & LOOPED SVG SCROLL SIGNATURE
   ========================================================================== */
function initScrollSignatureLine() {
  const wrapper = document.getElementById('scrollSignatureWrapper');
  const svg = document.getElementById('scrollSignatureSvg');
  const guidePath = document.getElementById('signatureGuidePath');
  const activePath = document.getElementById('signatureActivePath');
  const decorGroup = document.getElementById('signatureDecorGroup');
  const milestonesGroup = document.getElementById('signatureMilestonesGroup');
  const nib = document.getElementById('signatureNib');
  const percentTag = document.getElementById('scrollPercentTag');

  if (!wrapper || !svg || !guidePath || !activePath || !nib) return;

  const sections = [
    { id: 'hero', label: '01 Hero' },
    { id: 'about', label: '02 About' },
    { id: 'skills', label: '03 Skills' },
    { id: 'projects', label: '04 Work' },
    { id: 'services', label: '05 Services' },
    { id: 'contact', label: '06 Contact' }
  ];

  let totalLength = 0;
  let milestoneNodes = [];
  let sectionFractions = [];

  /**
   * Builds a bespoke curved & looped hand-drawn SVG path scaled cleanly
   * to the current viewport width so loops stay circular on all devices.
   */
  function buildSignaturePath(width, height) {
    const padX = Math.max(18, Math.min(48, width * 0.03));
    const usableW = Math.max(240, width - padX * 2);
    const midY = height * 0.52;
    const amp = Math.min(11, height * 0.24);
    const loopR = width < 640 ? 7 : 10;

    // 3 artistic loops on wider screens, 2 on compact screens
    const loopPositions = width < 640 ? [0.28, 0.72] : [0.2, 0.52, 0.82];
    const startX = padX;
    const startY = midY - amp * 0.25;

    let d = `M ${startX.toFixed(1)} ${startY.toFixed(1)}`;
    let prevX = startX;
    let prevY = startY;

    loopPositions.forEach((ratio, idx) => {
      const lx = padX + usableW * ratio;
      const dir = idx % 2 === 0 ? -1 : 1;
      const entryY = midY + dir * (amp * 0.45);
      const cp1x = prevX + (lx - prevX) * 0.35;
      const cp1y = prevY - dir * amp * 0.9;
      const cp2x = prevX + (lx - prevX) * 0.72;
      const cp2y = entryY + dir * amp * 0.75;

      // Smooth organic wave into loop entrance
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${(lx - loopR).toFixed(1)} ${entryY.toFixed(1)}`;

      // Calligraphic loop flourish
      const topY = entryY - loopR * 1.45;
      const botY = entryY + loopR * 0.95;
      d += ` C ${(lx - loopR * 0.2).toFixed(1)} ${topY.toFixed(1)}, ${(lx + loopR * 1.35).toFixed(1)} ${topY.toFixed(1)}, ${(lx + loopR * 0.8).toFixed(1)} ${entryY.toFixed(1)}`;
      d += ` C ${(lx + loopR * 0.25).toFixed(1)} ${botY.toFixed(1)}, ${(lx - loopR * 0.8).toFixed(1)} ${botY.toFixed(1)}, ${(lx + loopR * 1.1).toFixed(1)} ${(entryY - dir * 2).toFixed(1)}`;

      prevX = lx + loopR * 1.1;
      prevY = entryY - dir * 2;
    });

    // Final graceful tail sweep with upward artist flourish
    const endX = padX + usableW;
    const endY = midY - amp * 0.2;
    const tailCp1x = prevX + (endX - prevX) * 0.4;
    const tailCp1y = prevY + amp * 0.95;
    const tailCp2x = prevX + (endX - prevX) * 0.75;
    const tailCp2y = endY - amp * 0.85;
    d += ` C ${tailCp1x.toFixed(1)} ${tailCp1y.toFixed(1)}, ${tailCp2x.toFixed(1)} ${tailCp2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

    return d;
  }

  function computeSectionFractions() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    sectionFractions = sections.map((sec) => {
      const el = document.getElementById(sec.id);
      if (!el) return 0;
      const top = Math.max(0, el.offsetTop - 95);
      return Math.min(0.98, Math.max(0.02, top / maxScroll));
    });
  }

  function renderSignatureTrack() {
    const width = wrapper.clientWidth || window.innerWidth;
    const height = wrapper.clientHeight || 46;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const pathD = buildSignaturePath(width, height);
    guidePath.setAttribute('d', pathD);
    activePath.setAttribute('d', pathD);

    totalLength = activePath.getTotalLength();
    activePath.style.strokeDasharray = `${totalLength}`;

    // Add tiny decorative ink dots & sparkles along the curve
    decorGroup.innerHTML = '';
    const decorFractions = [0.09, 0.27, 0.43, 0.64, 0.77, 0.92];
    decorFractions.forEach((f, i) => {
      const pt = activePath.getPointAtLength(totalLength * f);
      const offsetY = i % 2 === 0 ? -9 : 9;
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', (pt.y + offsetY).toFixed(1));
      dot.setAttribute('r', i % 2 === 0 ? '1.8' : '1.4');
      dot.setAttribute('fill', i % 2 === 0 ? '#C5A16A' : '#E8C9D0');
      dot.setAttribute('opacity', '0.7');
      decorGroup.appendChild(dot);
    });

    // Place clickable section milestone markers directly onto the curved path
    computeSectionFractions();
    milestonesGroup.innerHTML = '';
    milestoneNodes = [];

    sections.forEach((sec, idx) => {
      const fraction = sectionFractions[idx];
      const pt = activePath.getPointAtLength(totalLength * fraction);

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'signature-milestone-group');
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', `Jump to ${sec.label}`);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('class', 'signature-milestone-dot');
      circle.setAttribute('cx', pt.x.toFixed(1));
      circle.setAttribute('cy', pt.y.toFixed(1));
      circle.setAttribute('r', '3.5');
      circle.setAttribute('fill', '#3B1425');
      circle.setAttribute('stroke', '#C5A16A');
      circle.setAttribute('stroke-width', '1.4');

      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('class', 'signature-milestone-label');
      label.setAttribute('x', pt.x.toFixed(1));
      label.setAttribute('y', (pt.y + 15).toFixed(1));
      label.setAttribute('text-anchor', idx === 0 ? 'start' : idx === sections.length - 1 ? 'end' : 'middle');
      label.textContent = sec.label;

      g.appendChild(circle);
      g.appendChild(label);

      const jumpToSection = () => {
        const target = document.getElementById(sec.id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      g.addEventListener('click', jumpToSection);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          jumpToSection();
        }
      });

      milestonesGroup.appendChild(g);
      milestoneNodes.push({ circle, fraction });
    });

    updateScrollSignatureProgress();
  }

  function updateScrollSignatureProgress() {
    if (!totalLength) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const drawLength = totalLength * progress;

    activePath.style.strokeDashoffset = `${totalLength - drawLength}`;

    // Position the glowing calligraphy nib along the exact curve point
    const point = activePath.getPointAtLength(drawLength);
    nib.setAttribute('transform', `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`);

    // Highlight reached milestones
    milestoneNodes.forEach((node) => {
      const reached = progress >= node.fraction - 0.015;
      node.circle.setAttribute('fill', reached ? '#C5A16A' : '#3B1425');
      node.circle.setAttribute('stroke', reached ? '#FAF5F0' : '#C5A16A');
    });

    if (percentTag) {
      const pct = Math.round(progress * 100);
      percentTag.textContent = `${String(pct).padStart(2, '0')}%`;
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollSignatureProgress();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderSignatureTrack, 120);
  });

  // Initial render + re-measure after fonts/images settle
  renderSignatureTrack();
  window.addEventListener('load', renderSignatureTrack);
}

/* ==========================================================================
   3. CUSTOM CREATIVE CURSOR (DESKTOP POINTER DEVICES)
   ========================================================================== */
function initCustomCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring || window.matchMedia('(hover: none)').matches) return;

  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const interactiveSelector = 'a, button, input, textarea, .skill-card, .project-card, .service-card, .signature-milestone-group';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      ring.classList.add('is-hovering');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      ring.classList.remove('is-hovering');
    }
  });
}

/* ==========================================================================
   4. SCROLL REVEAL & SKILL RING ANIMATIONS
   ========================================================================== */
function initScrollRevealAndSkillRings() {
  const revealElements = document.querySelectorAll('.reveal-up');
  const skillRings = document.querySelectorAll('.ring-progress');

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // Animate circular SVG proficiency arcs when #skills enters viewport
  const skillsSection = document.getElementById('skills');
  if (skillsSection && skillRings.length) {
    const circumference = 2 * Math.PI * 26; // r = 26 => ~163.36
    const skillsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          skillRings.forEach((ring, i) => {
            const targetPct = Number(ring.dataset.target || 85);
            const offset = circumference - (targetPct / 100) * circumference;
            setTimeout(() => {
              ring.style.strokeDashoffset = `${offset.toFixed(2)}`;
            }, i * 110);
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.22 }
    );
    skillsObserver.observe(skillsSection);
  }
}

/* ==========================================================================
   5. PROJECTS FILTERING + LIVE DEMO & SOURCE CODE MODALS (SWEETALERT2)
   ========================================================================== */
function initProjectShowcase() {
  const filterButtons = document.querySelectorAll('.filter-pill');
  const projectItems = document.querySelectorAll('.project-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      projectItems.forEach((item) => {
        const categories = (item.dataset.category || '').split(' ');
        const show = filter === 'all' || categories.includes(filter);
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  const projectCatalog = {
    hunar: {
      title: 'Hunar Events Hub',
      year: '2026',
      role: 'Lead Frontend & UI Developer',
      highlights: [
        'Role-based views for Students, Teachers & Campus Administrators',
        'Digital QR Event Passes & duplicate-registration prevention',
        'Printable E-Certificates and live seat capacity indicators'
      ],
      summary: 'Built for campus event management—unifying technical workshops, career expos, and exhibitions inside one responsive Bootstrap 5 & JavaScript experience.',
      codeSnippet: `// Dynamic Event Registration & Seat Guard\nfunction registerForEvent(eventId, studentId) {\n  const event = eventsStore.find(e => e.id === eventId);\n  if (!event || event.seatsLeft <= 0) return showAlert('Event Full');\n  issueQrPass({ eventId, studentId, issuedAt: Date.now() });\n}`
    },
    atelier: {
      title: 'Maison Roseraie Atelier',
      year: '2025',
      role: 'UI/UX Designer & Web Developer',
      highlights: [
        'Asymmetric editorial split-screen showcase with warm cream paper contrast',
        'Interactive scent note filter pills & botanical story cards',
        'Fluid mobile-first responsive adaptation across breakpoints'
      ],
      summary: 'A luxury fragrance and botanical journal website marrying fine editorial typography with tactile hover micro-interactions.',
      codeSnippet: `/* Editorial Grid & Arch Frame */\n.atelier-arch {\n  border-radius: 210px 210px 24px 24px;\n  border: 1.5px solid var(--gold);\n  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);\n}`
    },
    kalam: {
      title: 'Kalam Motion Lab',
      year: '2025',
      role: 'Creative Frontend Developer',
      highlights: [
        'Real-time SVG strokeDashoffset path choreography',
        'Live cubic-bezier curve previewer & contrast checker',
        'Keyboard-accessible interactive specimen canvas'
      ],
      summary: 'An experimental typography and SVG curve studio crafted to help designers test expressive motion timing before production.',
      codeSnippet: `// Animate SVG Signature Stroke Along Scroll\nconst len = path.getTotalLength();\npath.style.strokeDasharray = len;\nconst pt = path.getPointAtLength(len * progress);\nnib.setAttribute('transform', \`translate(\${pt.x}, \${pt.y})\`);`
    },
    verve: {
      title: 'Verve Sketch UI Kit',
      year: '2026',
      role: 'Design Systems & Frontend Engineer',
      highlights: [
        'Custom Bootstrap 5 theme overrides in Deep Maroon & Muted Gold',
        'Hand-drawn SVG separators, sketch badges & accessible form states',
        'Pre-styled SweetAlert2 feedback and confirmation templates'
      ],
      summary: 'A reusable component library created so expressive, art-directed portfolios never look like default Bootstrap templates.',
      codeSnippet: `// Reusable SweetAlert2 Maroon Theme Helper\nconst maroonAlert = Swal.mixin({\n  customClass: {\n    popup: 'swal-maroon-popup',\n    confirmButton: 'swal-maroon-confirm'\n  },\n  buttonsStyling: false\n});`
    }
  };

  document.querySelectorAll('.btn-project-demo').forEach((btn) => {
    btn.addEventListener('click', () => {
      const project = projectCatalog[btn.dataset.project];
      if (!project) return;

      const listItems = project.highlights.map((item) => `<li>${item}</li>`).join('');
      Swal.fire({
        title: `${project.title} (${project.year})`,
        html: `
          <div class="text-start">
            <p class="small fw-semibold mb-2" style="color:#812C49;">Role: ${project.role}</p>
            <p class="mb-3">${project.summary}</p>
            <div class="cv-preview-box">
              <strong class="d-block mb-1" style="color:#641B32;">Interactive Highlights:</strong>
              <ul class="mb-0 ps-3">${listItems}</ul>
            </div>
          </div>
        `,
        confirmButtonText: 'Request Live Walkthrough',
        showCancelButton: true,
        cancelButtonText: 'Close Preview',
        customClass: {
          popup: 'swal-maroon-popup',
          title: 'swal-maroon-title',
          confirmButton: 'swal-maroon-confirm',
          cancelButton: 'swal-maroon-cancel'
        },
        buttonsStyling: false
      }).then((result) => {
        if (result.isConfirmed) {
          prefillContactSubject(`Demo Walkthrough: ${project.title}`);
        }
      });
    });
  });

  document.querySelectorAll('.btn-project-code').forEach((btn) => {
    btn.addEventListener('click', () => {
      const project = projectCatalog[btn.dataset.project];
      if (!project) return;

      Swal.fire({
        title: `Source Architecture — ${project.title}`,
        html: `
          <div class="text-start">
            <p class="small mb-2">Excerpt from the modular frontend implementation:</p>
            <pre class="code-snippet-pre"><code>${escapeHtml(project.codeSnippet)}</code></pre>
          </div>
        `,
        confirmButtonText: 'Ask About This Code',
        showCancelButton: true,
        cancelButtonText: 'Done',
        customClass: {
          popup: 'swal-maroon-popup',
          title: 'swal-maroon-title',
          confirmButton: 'swal-maroon-confirm',
          cancelButton: 'swal-maroon-cancel'
        },
        buttonsStyling: false
      }).then((result) => {
        if (result.isConfirmed) {
          prefillContactSubject(`Code Inquiry: ${project.title}`);
        }
      });
    });
  });
}

/* ==========================================================================
   6. SERVICE BUTTONS -> PREFILL CONTACT SUBJECT
   ========================================================================== */
function initServiceQuickFill() {
  document.querySelectorAll('.service-cta-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.dataset.service || 'Web Project';
      prefillContactSubject(`Service Inquiry: ${serviceName}`);
    });
  });
}

function prefillContactSubject(subjectText) {
  const contactSection = document.getElementById('contact');
  const subjectInput = document.getElementById('contactSubject');
  if (subjectInput) {
    subjectInput.value = subjectText;
    subjectInput.classList.remove('is-invalid-field');
    subjectInput.classList.add('is-valid-field');
    const feedback = document.getElementById('subjectFeedback');
    if (feedback) feedback.textContent = '';
  }
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => subjectInput && subjectInput.focus(), 650);
  }
}

/* ==========================================================================
   7. DOWNLOAD CV INTERACTION (SWEETALERT2 PREVIEW + GENERATED RESUME)
   ========================================================================== */
function initDownloadCv() {
  const cvBtn = document.getElementById('downloadCvBtn');
  if (!cvBtn) return;

  cvBtn.addEventListener('click', () => {
    Swal.fire({
      title: "Hiba — Creative Web Developer CV",
      html: `
        <div class="cv-preview-box">
          <p class="mb-2"><strong>Profile:</strong> Creative Web Developer specializing in HTML5, CSS3, Bootstrap 5, JavaScript, Responsive Design &amp; UI/UX.</p>
          <p class="mb-2"><strong>Featured Work:</strong> Hunar Events Hub, Maison Roseraie Atelier, Kalam Motion Lab, Verve Sketch UI Kit.</p>
          <p class="mb-0"><strong>Format:</strong> Clean, print-ready HTML resume ready to save or print as PDF.</p>
        </div>
      `,
      icon: 'info',
      iconColor: '#641B32',
      showCancelButton: true,
      confirmButtonText: 'Download CV Now',
      cancelButtonText: 'Maybe Later',
      customClass: {
        popup: 'swal-maroon-popup',
        title: 'swal-maroon-title',
        confirmButton: 'swal-maroon-confirm',
        cancelButton: 'swal-maroon-cancel'
      },
      buttonsStyling: false
    }).then((result) => {
      if (result.isConfirmed) {
        triggerCvFileDownload();
        Swal.fire({
          title: 'CV Downloaded!',
          text: 'Hiba_Web_Developer_CV.html has been saved. Open it in your browser anytime to view or print as PDF.',
          icon: 'success',
          iconColor: '#641B32',
          confirmButtonText: 'Wonderful',
          customClass: {
            popup: 'swal-maroon-popup',
            title: 'swal-maroon-title',
            confirmButton: 'swal-maroon-confirm'
          },
          buttonsStyling: false
        });
      }
    });
  });
}

function triggerCvFileDownload() {
  const cvHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Hiba — Creative Web Developer CV</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #3B1425; background: #FAF5F0; margin: 0; padding: 40px; line-height: 1.6; }
  .sheet { max-width: 800px; margin: auto; background: #fff; padding: 42px; border: 2px solid #C5A16A; border-radius: 14px; }
  h1 { color: #641B32; margin: 0 0 4px; font-size: 32px; }
  .tagline { color: #812C49; font-style: italic; margin-bottom: 18px; }
  h2 { color: #641B32; border-bottom: 1.5px solid #E8C9D0; padding-bottom: 6px; margin-top: 24px; font-size: 16px; text-transform: uppercase; letter-spacing: 1.5px; }
  ul { padding-left: 18px; }
  .meta { font-size: 14px; color: #6C4A56; }
</style>
</head>
<body>
  <div class="sheet">
    <h1>Hiba</h1>
    <div class="tagline">Creative Web Developer — "Creative Mind. Code That Speaks."</div>
    <p class="meta">Email: hiba.creative.dev@gmail.com | Location: Karachi, Pakistan</p>
    <h2>Profile</h2>
    <p>Passionate Web Developer who loves transforming creative ideas into beautiful, interactive, responsive, and meaningful digital experiences.</p>
    <h2>Core Skills</h2>
    <ul>
      <li>HTML5 (Semantic Markup, Accessibility, SVG Graphics)</li>
      <li>CSS3 (Grid, Flexbox, Custom Themes, Keyframe Animations)</li>
      <li>JavaScript (ES6+, DOM Choreography, Form Validation, Interactive UI)</li>
      <li>Bootstrap 5, Responsive Web Design, UI/UX Wireframing &amp; Prototyping</li>
    </ul>
    <h2>Selected Projects</h2>
    <ul>
      <li><strong>Hunar Events Hub:</strong> Multi-role campus event management platform with QR passes and digital certificates.</li>
      <li><strong>Maison Roseraie Atelier:</strong> Luxury editorial storefront with responsive magazine layout.</li>
      <li><strong>Kalam Motion Lab:</strong> Interactive typography &amp; SVG Bezier animation playground.</li>
      <li><strong>Verve Sketch UI Kit:</strong> Custom Bootstrap 5 &amp; SweetAlert2 editorial component kit.</li>
    </ul>
  </div>
</body>
</html>`;

  const blob = new Blob([cvHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Hiba_Web_Developer_CV.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* ==========================================================================
   8. CONTACT FORM VALIDATION & SWEETALERT2 FEEDBACK
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('contactName'),
      feedback: document.getElementById('nameFeedback'),
      validate: (val) => val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'
    },
    email: {
      input: document.getElementById('contactEmail'),
      feedback: document.getElementById('emailFeedback'),
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()) ? '' : 'Please enter a valid email address.'
    },
    subject: {
      input: document.getElementById('contactSubject'),
      feedback: document.getElementById('subjectFeedback'),
      validate: (val) => val.trim().length >= 3 ? '' : 'Please include a short subject (at least 3 characters).'
    },
    message: {
      input: document.getElementById('contactMessage'),
      feedback: document.getElementById('messageFeedback'),
      validate: (val) => val.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.'
    }
  };

  function validateSingleField(fieldObj) {
    const errorMsg = fieldObj.validate(fieldObj.input.value);
    fieldObj.feedback.textContent = errorMsg;
    fieldObj.input.classList.toggle('is-invalid-field', Boolean(errorMsg));
    fieldObj.input.classList.toggle('is-valid-field', !errorMsg);
    return errorMsg;
  }

  Object.values(fields).forEach((fieldObj) => {
    fieldObj.input.addEventListener('input', () => validateSingleField(fieldObj));
    fieldObj.input.addEventListener('blur', () => validateSingleField(fieldObj));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const errors = [];
    Object.values(fields).forEach((fieldObj) => {
      const err = validateSingleField(fieldObj);
      if (err) errors.push(err);
    });

    if (errors.length > 0) {
      const errorListHtml = `<ul class="text-start mb-0 ps-3">${errors.map((err) => `<li>${err}</li>`).join('')}</ul>`;
      Swal.fire({
        title: 'Please Check Your Details',
        html: errorListHtml,
        icon: 'error',
        iconColor: '#812C49',
        confirmButtonText: 'Fix & Continue',
        customClass: {
          popup: 'swal-maroon-popup',
          title: 'swal-maroon-title',
          confirmButton: 'swal-maroon-confirm'
        },
        buttonsStyling: false
      });
      return;
    }

    const senderName = escapeHtml(fields.name.input.value.trim());
    const senderSubject = escapeHtml(fields.subject.input.value.trim());

    Swal.fire({
      title: `Thank You, ${senderName}!`,
      html: `
        <p class="mb-2">Your message regarding <strong>"${senderSubject}"</strong> has been received.</p>
        <p class="small mb-0" style="color:#6C4A56;">Hiba will review your note and reply shortly.</p>
      `,
      icon: 'success',
      iconColor: '#641B32',
      confirmButtonText: 'Back to Portfolio',
      customClass: {
        popup: 'swal-maroon-popup',
        title: 'swal-maroon-title',
        confirmButton: 'swal-maroon-confirm'
      },
      buttonsStyling: false
    });

    form.reset();
    Object.values(fields).forEach((fieldObj) => {
      fieldObj.input.classList.remove('is-valid-field', 'is-invalid-field');
      fieldObj.feedback.textContent = '';
    });
  });
}

/* ==========================================================================
   9. UTILITIES
   ========================================================================== */
function updateFooterYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}
