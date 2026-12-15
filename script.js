/* ==========================================================================
   Muthukumar K — Senior Portfolio Controller (Vanilla ES6+ JavaScript)
   Modules: Scroll Progress, Typing Engine, Skill Filter, Project Dialog,
            Command Palette, 3D Tilt & Spotlight, Clipboard, Form Validation
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  /* ------------------------------------------------------------------------
     1. Project Architecture Data (Strictly Factual — No Invented Claims)
     ------------------------------------------------------------------------ */
  const PROJECT_DETAILS = {
    bookshelf: {
      tag: "PRJ-01 // MERN STACK",
      title: "Book Shelf CRUD",
      description:
        "Beginner MERN application with account login, server-side sessions, and private book records. Includes CRUD data stored in a books collection and session data stored separately.",
      technologies: ["MongoDB", "React", "Express", "Node.js"],
      highlights: [
        "Account login with server-side session management",
        "Private per-user book records supporting Create, Read, Update, and Delete",
        "Dedicated MongoDB books collection with session data stored separately",
      ],
    },
    todo: {
      tag: "PRJ-02 // AUTHENTICATED CRUD",
      title: "Todo App — CRUD + Login",
      description:
        "Built a multi-user todo application with account registration and login. Users can create, view, edit, and delete their own todo items through authenticated API routes.",
      technologies: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "MongoDB"],
      highlights: [
        "Multi-user account registration and login flow",
        "Authenticated API routes restricting access to each user's todo items",
        "Full CRUD operations persisted in MongoDB",
      ],
    },
    portfolio: {
      tag: "PRJ-03 // FRONTEND PRESENCE",
      title: "Portfolio Website",
      description:
        "Created a personal portfolio website using HTML and CSS to present profile information and provide a web-based personal presence.",
      technologies: ["HTML", "CSS"],
      highlights: [
        "Clean semantic HTML structure presenting profile information",
        "Custom CSS layout for a structured web-based personal presence",
      ],
    },
  };

  /* ------------------------------------------------------------------------
     2. DOM Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const dom = {
      navbar: document.getElementById("navbar"),
      navToggle: document.getElementById("nav-toggle"),
      navMenu: document.getElementById("nav-menu"),
      navLinks: document.querySelectorAll(".nav-link"),
      sections: document.querySelectorAll("main section[id]"),
      progressBar: document.getElementById("scroll-progress-bar"),
      backToTop: document.getElementById("back-to-top"),
      typingText: document.getElementById("typing-text"),
      revealItems: document.querySelectorAll(".reveal"),
      skillCards: document.querySelectorAll(".skill-card"),
      filterButtons: document.querySelectorAll(".filter-btn"),
      spotlightCards: document.querySelectorAll(".spotlight-card"),
      tiltCards: document.querySelectorAll(".tilt-card"),
      inspectButtons: document.querySelectorAll(".inspect-project-btn"),
      projectDialog: document.getElementById("project-dialog"),
      projectDialogClose: document.getElementById("project-dialog-close"),
      projectDialogTag: document.getElementById("project-dialog-tag"),
      projectDialogTitle: document.getElementById("project-dialog-title"),
      projectDialogDesc: document.getElementById("project-dialog-desc"),
      projectDialogTech: document.getElementById("project-dialog-tech"),
      projectDialogHighlights: document.getElementById("project-dialog-highlights"),
      cmdTrigger: document.getElementById("cmd-trigger"),
      cmdDialog: document.getElementById("cmd-dialog"),
      cmdInput: document.getElementById("cmd-input"),
      cmdList: document.getElementById("cmd-list"),
      copyButtons: document.querySelectorAll(".copy-btn"),
      placeholderLinks: document.querySelectorAll(".placeholder-link"),
      contactForm: document.getElementById("contact-form"),
      formStatus: document.getElementById("form-status"),
      messageCounter: document.getElementById("message-counter"),
      toast: document.getElementById("toast"),
      yearEl: document.getElementById("current-year"),
    };

    if (dom.yearEl) {
      dom.yearEl.textContent = new Date().getFullYear();
    }

    /* ----------------------------------------------------------------------
       3. Toast Notification Utility
       ---------------------------------------------------------------------- */
    let toastTimeout;
    function showToast(message) {
      if (!dom.toast) return;
      dom.toast.textContent = message;
      dom.toast.hidden = false;
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        dom.toast.hidden = true;
      }, 3600);
    }

    /* ----------------------------------------------------------------------
       4. Hero Typing Animation
       ---------------------------------------------------------------------- */
    const roles = [
      "Software Developer",
      "Frontend Developer",
      "Web Developer",
      "Technology Enthusiast",
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tickTyping() {
      if (!dom.typingText) return;
      const word = roles[roleIdx];

      if (!deleting) {
        charIdx += 1;
        dom.typingText.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          setTimeout(tickTyping, 1600);
          return;
        }
        setTimeout(tickTyping, 80);
      } else {
        charIdx -= 1;
        dom.typingText.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickTyping, 320);
          return;
        }
        setTimeout(tickTyping, 42);
      }
    }

    tickTyping();

    /* ----------------------------------------------------------------------
       5. Navigation Drawer & Smooth Scrolling
       ---------------------------------------------------------------------- */
    function closeMobileMenu() {
      if (!dom.navMenu || !dom.navToggle) return;
      dom.navMenu.classList.remove("open");
      dom.navToggle.classList.remove("active");
      dom.navToggle.setAttribute("aria-expanded", "false");
    }

    dom.navToggle?.addEventListener("click", () => {
      const isOpen = dom.navMenu.classList.toggle("open");
      dom.navToggle.classList.toggle("active", isOpen);
      dom.navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#" || anchor.classList.contains("placeholder-link")) {
          return;
        }
        const target = document.querySelector(href);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
          closeMobileMenu();
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (
        dom.navMenu?.classList.contains("open") &&
        !dom.navMenu.contains(event.target) &&
        !dom.navToggle.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

    /* ----------------------------------------------------------------------
       6. Scroll Progress Bar, Active Scroll-Spy & Back-to-Top
       ---------------------------------------------------------------------- */
    let scrollTicking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

      if (dom.progressBar) {
        dom.progressBar.style.transform = `scaleX(${progress})`;
      }

      dom.navbar?.classList.toggle("scrolled", scrollY > 20);
      dom.backToTop?.classList.toggle("show", scrollY > 420);

      const offset = scrollY + 140;
      dom.sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute("id");
        if (offset >= top && offset < top + height) {
          dom.navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${id}`
            );
          });
        }
      });

      scrollTicking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          window.requestAnimationFrame(updateOnScroll);
          scrollTicking = true;
        }
      },
      { passive: true }
    );
    updateOnScroll();

    dom.backToTop?.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    /* ----------------------------------------------------------------------
       7. IntersectionObserver: Scroll Reveals & Skill Meters
       ---------------------------------------------------------------------- */
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");

          entry.target
            .querySelectorAll(".skill-meter-fill")
            .forEach((meter) => {
              const target = meter.getAttribute("data-progress");
              if (target) meter.style.width = target;
            });

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    dom.revealItems.forEach((item) => revealObserver.observe(item));

    /* ----------------------------------------------------------------------
       8. Interactive Skill Category Filtering
       ---------------------------------------------------------------------- */
    dom.filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter");

        dom.filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        dom.skillCards.forEach((card) => {
          const matches =
            category === "all" || card.getAttribute("data-category") === category;
          card.classList.toggle("is-hidden", !matches);

          if (matches) {
            card.classList.add("visible");
            const meter = card.querySelector(".skill-meter-fill");
            if (meter) {
              meter.style.width = meter.getAttribute("data-progress") || "0%";
            }
          }
        });
      });
    });

    /* ----------------------------------------------------------------------
       9. Cursor Spotlight & Subtle 3D Tilt (Desktop Non-Reduced-Motion)
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && !isTouchDevice) {
      dom.spotlightCards.forEach((card) => {
        card.addEventListener("mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
          card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
        });
      });

      dom.tiltCards.forEach((card) => {
        card.addEventListener("mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(
            2
          )}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
        });

        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      });
    }

    /* ----------------------------------------------------------------------
       10. Native HTML5 Dialog: Project Quick-View Modal
       ---------------------------------------------------------------------- */
    function openProjectDialog(projectKey) {
      const data = PROJECT_DETAILS[projectKey];
      if (!data || !dom.projectDialog) return;

      dom.projectDialogTag.textContent = data.tag;
      dom.projectDialogTitle.textContent = data.title;
      dom.projectDialogDesc.textContent = data.description;

      dom.projectDialogTech.textContent = "";
      data.technologies.forEach((tech) => {
        const li = document.createElement("li");
        li.textContent = tech;
        dom.projectDialogTech.appendChild(li);
      });

      dom.projectDialogHighlights.textContent = "";
      data.highlights.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        dom.projectDialogHighlights.appendChild(li);
      });

      dom.projectDialog.showModal();
    }

    dom.inspectButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        openProjectDialog(btn.getAttribute("data-project"));
      });
    });

    dom.projectDialogClose?.addEventListener("click", () => {
      dom.projectDialog?.close();
    });

    dom.projectDialog?.addEventListener("click", (event) => {
      if (event.target === dom.projectDialog) {
        dom.projectDialog.close();
      }
    });

    /* ----------------------------------------------------------------------
       11. Keyboard Command Palette (Ctrl+K / Cmd+K / "/")
       ---------------------------------------------------------------------- */
    const COMMANDS = [
      { label: "Go to Home", hint: "#home", icon: "fa-house", action: () => jumpTo("#home") },
      { label: "Go to About Me", hint: "#about", icon: "fa-user", action: () => jumpTo("#about") },
      { label: "Go to Technical Skills", hint: "#skills", icon: "fa-code", action: () => jumpTo("#skills") },
      { label: "Go to Projects", hint: "#projects", icon: "fa-layer-group", action: () => jumpTo("#projects") },
      { label: "Go to Education", hint: "#education", icon: "fa-graduation-cap", action: () => jumpTo("#education") },
      { label: "Go to Certifications", hint: "#certifications", icon: "fa-award", action: () => jumpTo("#certifications") },
      { label: "Go to Contact", hint: "#contact", icon: "fa-envelope", action: () => jumpTo("#contact") },
      {
        label: "Copy Email Address",
        hint: "muthukumark0908@gmail.com",
        icon: "fa-copy",
        action: () => copyText("muthukumark0908@gmail.com", "Email copied to clipboard."),
      },
      {
        label: "Copy Phone Number",
        hint: "6383922659",
        icon: "fa-phone",
        action: () => copyText("6383922659", "Phone number copied to clipboard."),
      },
      {
        label: "View Resume PDF",
        hint: "New Tab",
        icon: "fa-file-pdf",
        action: () => window.open("assets/Muthukumar_K_Resume.pdf", "_blank", "noopener"),
      },
      {
        label: "Download Resume PDF",
        hint: "PDF",
        icon: "fa-file-arrow-down",
        action: () => document.getElementById("download-resume-btn")?.click(),
      },
    ];

    function jumpTo(selector) {
      document.querySelector(selector)?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }

    function renderCommands(query = "") {
      if (!dom.cmdList) return;
      const normalized = query.trim().toLowerCase();
      const filtered = COMMANDS.filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(normalized) ||
          cmd.hint.toLowerCase().includes(normalized)
      );

      dom.cmdList.textContent = "";
      if (filtered.length === 0) {
        const empty = document.createElement("li");
        empty.className = "cmd-item";
        empty.textContent = "No matching commands found.";
        dom.cmdList.appendChild(empty);
        return;
      }

      filtered.forEach((cmd, index) => {
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = `cmd-item${index === 0 ? " selected" : ""}`;

        const left = document.createElement("span");
        left.className = "cmd-item-left";
        const icon = document.createElement("i");
        icon.className = `fa-solid ${cmd.icon}`;
        icon.setAttribute("aria-hidden", "true");
        const text = document.createElement("span");
        text.textContent = cmd.label;
        left.append(icon, text);

        const hint = document.createElement("span");
        hint.className = "cmd-item-hint";
        hint.textContent = cmd.hint;

        button.append(left, hint);
        button.addEventListener("click", () => {
          dom.cmdDialog?.close();
          cmd.action();
        });

        li.appendChild(button);
        dom.cmdList.appendChild(li);
      });
    }

    function openCommandPalette() {
      if (!dom.cmdDialog) return;
      if (dom.cmdInput) dom.cmdInput.value = "";
      renderCommands("");
      dom.cmdDialog.showModal();
      dom.cmdInput?.focus();
    }

    dom.cmdTrigger?.addEventListener("click", openCommandPalette);

    dom.cmdInput?.addEventListener("input", (event) => {
      renderCommands(event.target.value);
    });

    dom.cmdInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        dom.cmdList?.querySelector(".cmd-item")?.click();
      }
    });

    dom.cmdDialog?.addEventListener("click", (event) => {
      if (event.target === dom.cmdDialog) {
        dom.cmdDialog.close();
      }
    });

    document.addEventListener("keydown", (event) => {
      const targetTag = event.target?.tagName;
      const isTypingField =
        targetTag === "INPUT" ||
        targetTag === "TEXTAREA" ||
        event.target?.isContentEditable;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dom.cmdDialog?.open) {
          dom.cmdDialog.close();
        } else {
          openCommandPalette();
        }
      } else if (event.key === "/" && !isTypingField && !dom.cmdDialog?.open) {
        event.preventDefault();
        openCommandPalette();
      }
    });

    /* ----------------------------------------------------------------------
       12. Clipboard Copy & Placeholder Link Guard
       ---------------------------------------------------------------------- */
    async function copyText(value, successMessage) {
      try {
        await navigator.clipboard.writeText(value);
        showToast(successMessage);
      } catch {
        showToast(`Copy value: ${value}`);
      }
    }

    dom.copyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.getAttribute("data-copy");
        if (value) {
          copyText(value, `Copied "${value}" to clipboard.`);
        }
      });
    });

    dom.placeholderLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        const isPlaceholder =
          href.includes("your-github-username") ||
          href.includes("your-linkedin-username") ||
          href === "#certificate-link-placeholder";

        if (isPlaceholder) {
          event.preventDefault();
          showToast(
            "Placeholder link: replace href in index.html with your actual URL."
          );
        }
      });
    });

    /* ----------------------------------------------------------------------
       13. Contact Form Validation (Client-Side Only — Honest Mailto Handoff)
       ---------------------------------------------------------------------- */
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");

    const errorMap = {
      name: document.getElementById("name-error"),
      email: document.getElementById("email-error"),
      subject: document.getElementById("subject-error"),
      message: document.getElementById("message-error"),
    };

    function setError(input, errorEl, msg) {
      if (!input || !errorEl) return;
      errorEl.textContent = msg;
      input.classList.toggle("invalid", Boolean(msg));
    }

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) {
        setError(nameInput, errorMap.name, "Please enter your name.");
        return false;
      }
      if (val.length < 2) {
        setError(nameInput, errorMap.name, "Name must be at least 2 characters.");
        return false;
      }
      setError(nameInput, errorMap.name, "");
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!val) {
        setError(emailInput, errorMap.email, "Please enter your email address.");
        return false;
      }
      if (!pattern.test(val)) {
        setError(emailInput, errorMap.email, "Please enter a valid email address.");
        return false;
      }
      setError(emailInput, errorMap.email, "");
      return true;
    }

    function validateSubject() {
      const val = subjectInput.value.trim();
      if (!val) {
        setError(subjectInput, errorMap.subject, "Please enter a subject.");
        return false;
      }
      if (val.length < 3) {
        setError(
          subjectInput,
          errorMap.subject,
          "Subject must be at least 3 characters."
        );
        return false;
      }
      setError(subjectInput, errorMap.subject, "");
      return true;
    }

    function validateMessage() {
      const val = messageInput.value.trim();
      if (!val) {
        setError(messageInput, errorMap.message, "Please write a message.");
        return false;
      }
      if (val.length < 10) {
        setError(
          messageInput,
          errorMap.message,
          "Message must be at least 10 characters."
        );
        return false;
      }
      setError(messageInput, errorMap.message, "");
      return true;
    }

    messageInput?.addEventListener("input", () => {
      if (dom.messageCounter) {
        dom.messageCounter.textContent = `${messageInput.value.length} / 500`;
      }
      validateMessage();
    });

    nameInput?.addEventListener("input", validateName);
    emailInput?.addEventListener("input", validateEmail);
    subjectInput?.addEventListener("input", validateSubject);

    dom.contactForm?.addEventListener("submit", (event) => {
      event.preventDefault();

      const valid = [
        validateName(),
        validateEmail(),
        validateSubject(),
        validateMessage(),
      ].every(Boolean);

      if (!valid) {
        if (dom.formStatus) dom.formStatus.hidden = true;
        return;
      }

      const subject = encodeURIComponent(subjectInput.value.trim());
      const body = encodeURIComponent(
        `Name: ${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}\n\n${messageInput.value.trim()}`
      );
      const mailtoHref = `mailto:muthukumark0908@gmail.com?subject=${subject}&body=${body}`;

      if (dom.formStatus) {
        dom.formStatus.textContent = "";

        const lead = document.createElement("strong");
        lead.textContent = "Validation passed. ";

        const msg = document.createTextNode(
          "No backend email service is connected to this static portfolio, so nothing was sent automatically. "
        );

        const mailLink = document.createElement("a");
        mailLink.href = mailtoHref;
        mailLink.textContent = "Open your email client with this message pre-filled";

        const tail = document.createTextNode(", or write directly to ");
        const emailBold = document.createElement("strong");
        emailBold.textContent = "muthukumark0908@gmail.com";

        dom.formStatus.append(lead, msg, mailLink, tail, emailBold, ".");
        dom.formStatus.hidden = false;
      }
    });
  });
})();
