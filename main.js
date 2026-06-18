/* ============================================================
   MOOD RING VINTAGE — main.js
   Handles: mobile nav, scroll FX, gallery filter, contact form
   Zero dependencies — vanilla JS only.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {


  /* ----------------------------------------------------------
     1. MOBILE NAVIGATION
     ---------------------------------------------------------- */

  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const body      = document.body;

  function openNav() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeNav() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    isOpen ? closeNav() : openNav();
  });

  // Close when a nav link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close when clicking outside the nav on mobile
  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeNav();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeNav();
      hamburger.focus();
    }
  });


  /* ----------------------------------------------------------
     2. STICKY HEADER SHADOW + BACK-TO-TOP VISIBILITY
     ---------------------------------------------------------- */

  const header    = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load in case of refresh-mid-page


  /* ----------------------------------------------------------
     3. BACK TO TOP BUTTON
     ---------------------------------------------------------- */

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ----------------------------------------------------------
     4. SCROLL-TRIGGERED ANIMATIONS (IntersectionObserver)
     ---------------------------------------------------------- */

  const animTargets = document.querySelectorAll('[data-animate]');

  if ('IntersectionObserver' in window && animTargets.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target); // animate once only
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px', // trigger slightly before fully in view
      }
    );

    animTargets.forEach((el) => observer.observe(el));
  } else {
    // Fallback for browsers without IntersectionObserver: show immediately
    animTargets.forEach((el) => el.classList.add('in-view'));
  }


  /* ----------------------------------------------------------
     5. GALLERY CATEGORY FILTER
     ---------------------------------------------------------- */

  const filterBtns   = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedCategory = btn.dataset.filter;

      // Show / hide items
      galleryItems.forEach((item) => {
        const itemCategory = item.dataset.category;
        const visible = selectedCategory === 'all' || itemCategory === selectedCategory;

        // Smooth transition via opacity + display
        if (visible) {
          item.style.display = '';
          // Slight delay so display:'' takes effect before opacity
          requestAnimationFrame(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.97)';
          // Wait for transition before removing from flow
          setTimeout(() => {
            if (item.style.opacity === '0') {
              item.style.display = 'none';
            }
          }, 280);
        }
      });
    });
  });

  // Apply initial transition style so the filter animation works
  galleryItems.forEach((item) => {
    item.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
  });


  /* ----------------------------------------------------------
     6. CONTACT FORM (Formspree AJAX)
     ----------------------------------------------------------
     Formspree processes the form server-side and routes to email.
     Sign up at formspree.io (free) and replace YOUR_FORM_ID
     in index.html with your actual endpoint ID.
     ---------------------------------------------------------- */

  const contactForm = document.getElementById('contactForm');
  const formStatus  = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn     = contactForm.querySelector('[type="submit"]');
      const originalLabel = submitBtn.textContent;

      // Disable button and show loading state
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled    = true;
      formStatus.textContent = '';
      formStatus.className   = 'form-status';

      // Warn if form ID hasn't been set up yet (development helper)
      if (contactForm.action.includes('YOUR_FORM_ID')) {
        formStatus.textContent = 'Setup needed: replace YOUR_FORM_ID in index.html with your Formspree endpoint. See README.md.';
        formStatus.className   = 'form-status error';
        submitBtn.textContent  = originalLabel;
        submitBtn.disabled     = false;
        return;
      }

      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' },
        });

        if (res.ok) {
          formStatus.textContent = '✓ Message sent! We\'ll get back to you soon.';
          formStatus.className   = 'form-status success';
          contactForm.reset();
        } else {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Server error');
        }
      } catch (err) {
        console.error('Form error:', err);
        formStatus.textContent = 'Something went wrong. Reach us directly on Instagram @_moodringvintage or by phone at (865) 766-5999.';
        formStatus.className   = 'form-status error';
      } finally {
        submitBtn.textContent = originalLabel;
        submitBtn.disabled    = false;
      }
    });
  }


}); // end DOMContentLoaded
