/* ==========================================================================
   LIDIPL - Interactive UI Controller
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* 1. Sticky Header & Back-to-Top */
  var header = document.querySelector('.site-header');
  var backToTop = document.getElementById('backToTop');

  function handleScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', y > 320);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 2. Desktop Dropdown Keyboard & Click Toggle */
  var dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
  dropdownItems.forEach(function (item) {
    var trigger = item.querySelector('.nav-link');
    if (!trigger) return;

    trigger.addEventListener('click', function (e) {
      if (trigger.getAttribute('href') === '#') {
        e.preventDefault();
      }
      var isOpen = item.classList.contains('is-open');
      dropdownItems.forEach(function (other) {
        other.classList.remove('is-open');
        var btn = other.querySelector('.nav-link');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-item.has-dropdown')) {
      dropdownItems.forEach(function (item) {
        item.classList.remove('is-open');
        var btn = item.querySelector('.nav-link');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* 3. Mobile Drawer Navigation */
  var mobileToggle = document.getElementById('mobileMenuToggle');
  var mobileDrawer = document.getElementById('mobileDrawer');
  var mobileClose = document.getElementById('mobileDrawerClose');

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMobileDrawer);
  if (mobileClose) mobileClose.addEventListener('click', closeMobileDrawer);
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', function (e) {
      if (e.target === mobileDrawer) closeMobileDrawer();
    });
  }

  document.querySelectorAll('.mobile-nav-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-submenu');
      var sub = targetId ? document.getElementById(targetId) : null;
      if (!sub) return;
      var open = sub.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* 4. Hero Carousel with Slide Counter */
  var slider = document.getElementById('headerCarousel');
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('.hero-dot'));
    var prevBtn = slider.querySelector('[data-slide="prev"]');
    var nextBtn = slider.querySelector('[data-slide="next"]');
    var heroCounter = document.getElementById('heroCounter');
    var currentIdx = 0;
    var intervalMs = parseInt(slider.getAttribute('data-interval') || '5000', 10);
    var timer = null;

    function padZero(n) {
      return n < 10 ? '0' + n : '' + n;
    }

    function goToSlide(idx) {
      if (!slides.length) return;
      currentIdx = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === currentIdx);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === currentIdx);
        d.setAttribute('aria-pressed', i === currentIdx ? 'true' : 'false');
      });
      if (heroCounter) {
        heroCounter.textContent = padZero(currentIdx + 1) + ' / ' + padZero(slides.length);
      }
    }

    function startAuto() {
      stopAuto();
      if (slides.length > 1) {
        timer = setInterval(function () {
          goToSlide(currentIdx + 1);
        }, intervalMs);
      }
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIdx - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIdx + 1);
        startAuto();
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        goToSlide(i);
        startAuto();
      });
    });

    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);

    var touchStartX = 0;
    slider.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        goToSlide(diff < 0 ? currentIdx + 1 : currentIdx - 1);
        startAuto();
      }
    }, { passive: true });

    goToSlide(0);
    startAuto();
  }

  /* 5. News Ticker Pause Toggle */
  var newsTicker = document.querySelector('.news-ticker');
  var tickerToggle = document.getElementById('tickerToggle');
  if (newsTicker && tickerToggle) {
    tickerToggle.addEventListener('click', function () {
      var paused = newsTicker.classList.toggle('is-paused');
      tickerToggle.textContent = paused ? 'Resume' : 'Pause';
      tickerToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
    });
  }

  /* 6. Projects Table Filter Pills, Search & Column Sorting */
  var projectSearch = document.getElementById('projectSearch');
  var projectsTable = document.getElementById('projectsTable');
  var projectCount = document.getElementById('projectCount');
  var filterPills = Array.prototype.slice.call(document.querySelectorAll('[data-filter-road]'));
  var activeRoadFilter = 'all';

  if (projectsTable) {
    var tbody = projectsTable.querySelector('tbody');
    var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
    var totalRows = rows.length;

    function applyProjectFilters() {
      var q = projectSearch ? projectSearch.value.trim().toLowerCase() : '';
      var visible = 0;
      rows.forEach(function (row) {
        var text = row.textContent.toLowerCase();
        var roadCell = row.cells[0] ? row.cells[0].textContent.trim().toLowerCase() : '';
        var matchesRoad = activeRoadFilter === 'all' || roadCell.indexOf(activeRoadFilter.toLowerCase()) !== -1;
        var matchesQuery = !q || text.indexOf(q) !== -1;
        var show = matchesRoad && matchesQuery;
        row.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (projectCount) {
        projectCount.textContent = 'Showing ' + visible + ' of ' + totalRows + ' projects';
      }
    }

    if (projectSearch) {
      projectSearch.addEventListener('input', applyProjectFilters);
    }

    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeRoadFilter = pill.getAttribute('data-filter-road') || 'all';
        filterPills.forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
        applyProjectFilters();
      });
    });

    var sortHeaders = projectsTable.querySelectorAll('thead th.is-sortable');
    sortHeaders.forEach(function (th, colIdx) {
      var sortDir = 1;
      th.addEventListener('click', function () {
        var sortType = th.getAttribute('data-sort-type') || 'text';
        var columnIndex = parseInt(th.getAttribute('data-col-index') || colIdx, 10);
        rows.sort(function (a, b) {
          var aText = a.cells[columnIndex] ? a.cells[columnIndex].textContent.trim() : '';
          var bText = b.cells[columnIndex] ? b.cells[columnIndex].textContent.trim() : '';
          if (sortType === 'number') {
            var aNum = parseFloat(aText.replace(/[^\d.]/g, '')) || 0;
            var bNum = parseFloat(bText.replace(/[^\d.]/g, '')) || 0;
            return (aNum - bNum) * sortDir;
          }
          if (sortType === 'date') {
            var aTime = Date.parse(aText) || 0;
            var bTime = Date.parse(bText) || 0;
            return (aTime - bTime) * sortDir;
          }
          return aText.localeCompare(bText) * sortDir;
        });
        sortDir *= -1;
        rows.forEach(function (r) { tbody.appendChild(r); });
      });
    });
  }

  /* 7. Enhanced Lightbox Viewer with Prev / Next Navigation */
  var lightbox = document.getElementById('siteLightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxCounter = document.getElementById('lightboxCounter');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]'));
  var lightboxIndex = 0;

  function showLightboxAt(index) {
    if (!lightbox || !lightboxImg || !lightboxTriggers.length) return;
    lightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    var el = lightboxTriggers[lightboxIndex];
    var src = el.getAttribute('data-lightbox-src');
    var alt = el.getAttribute('data-lightbox-alt') || 'LIDIPL Project Photograph';
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxCaption) lightboxCaption.textContent = alt;
    if (lightboxCounter) lightboxCounter.textContent = (lightboxIndex + 1) + ' / ' + lightboxTriggers.length;
    if (lightboxPrev) lightboxPrev.style.display = lightboxTriggers.length > 1 ? 'inline-flex' : 'none';
    if (lightboxNext) lightboxNext.style.display = lightboxTriggers.length > 1 ? 'inline-flex' : 'none';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  lightboxTriggers.forEach(function (el, idx) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showLightboxAt(idx);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', function () { showLightboxAt(lightboxIndex - 1); });
  if (lightboxNext) lightboxNext.addEventListener('click', function () { showLightboxAt(lightboxIndex + 1); });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* 8. Career Accordion & Application Modal */
  var vacancyCards = document.querySelectorAll('.vacancy-card');
  vacancyCards.forEach(function (card) {
    var trigger = card.querySelector('.vacancy-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', function () {
      var isOpen = card.classList.contains('is-open');
      vacancyCards.forEach(function (other) {
        other.classList.remove('is-open');
        var btn = other.querySelector('.vacancy-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        card.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  var applyModal = document.getElementById('myForm');
  var applyRoleLabel = document.getElementById('applyRoleTitle');
  var careerForm = document.getElementById('careerApplicationForm');
  var careerFeedback = document.getElementById('careerFeedback');

  window.openForm = function (positionTitle) {
    if (!applyModal) return;
    if (applyRoleLabel) {
      applyRoleLabel.textContent = positionTitle ? 'Position: ' + positionTitle : 'Position';
    }
    if (careerFeedback) {
      careerFeedback.className = 'form-feedback';
      careerFeedback.textContent = '';
    }
    applyModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  window.closeForm = function () {
    if (!applyModal) return;
    applyModal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  if (applyModal) {
    applyModal.addEventListener('click', function (e) {
      if (e.target === applyModal) window.closeForm();
    });
  }

  if (careerForm) {
    careerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = (careerForm.querySelector('[name="sender_name"]') || {}).value || '';
      var mobileVal = (careerForm.querySelector('[name="sender_mobile"]') || {}).value || '';
      var emailVal = (careerForm.querySelector('[name="sender_email"]') || {}).value || '';
      var qualVal = (careerForm.querySelector('[name="subject"]') || {}).value || '';
      var expVal = (careerForm.querySelector('[name="message"]') || {}).value || '';

      if (!nameVal.trim() || !mobileVal.trim() || !emailVal.trim() || !qualVal.trim() || !expVal.trim()) {
        if (careerFeedback) {
          careerFeedback.className = 'form-feedback is-visible is-error';
          careerFeedback.textContent = 'Please complete all required application fields before submitting.';
        }
        return;
      }

      var roleText = applyRoleLabel ? applyRoleLabel.textContent : 'Job Application';
      var mailSubject = encodeURIComponent('Application - ' + roleText + ' - ' + nameVal.trim());
      var mailBody = encodeURIComponent(
        'Name: ' + nameVal.trim() +
        '\nMobile: ' + mobileVal.trim() +
        '\nEmail: ' + emailVal.trim() +
        '\nQualification: ' + qualVal.trim() +
        '\nExperience: ' + expVal.trim()
      );

      if (careerFeedback) {
        careerFeedback.className = 'form-feedback is-visible is-success';
        careerFeedback.innerHTML =
          'Thank you, ' + escapeHtml(nameVal.trim()) + '. Your application details have been prepared. ' +
          '<a href="mailto:hr.ho@lidipl.com?subject=' + mailSubject + '&body=' + mailBody + '" style="text-decoration:underline;font-weight:700;">Click here to send directly to hr.ho@lidipl.com</a>.';
      }
    });
  }

  /* 9. Contact Form Validation & Submission */
  var contactForm = document.getElementById('contactForm');
  var contactFeedback = document.getElementById('contactFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = contactForm.querySelector('[name="username"]');
      var emailEl = contactForm.querySelector('[name="email"]');
      var mobileEl = contactForm.querySelector('[name="mobile"]');
      var msgEl = contactForm.querySelector('[name="message"]');

      var nameVal = nameEl ? nameEl.value.trim() : '';
      var emailVal = emailEl ? emailEl.value.trim() : '';
      var mobileVal = mobileEl ? mobileEl.value.trim() : '';
      var msgVal = msgEl ? msgEl.value.trim() : '';

      if (!nameVal || !emailVal || !msgVal) {
        if (contactFeedback) {
          contactFeedback.className = 'form-feedback is-visible is-error';
          contactFeedback.textContent = 'Please fill in your name, email address, and message.';
        }
        return;
      }

      var subject = encodeURIComponent('Website Inquiry from ' + nameVal);
      var body = encodeURIComponent(
        'Name: ' + nameVal +
        '\nEmail: ' + emailVal +
        '\nMobile: ' + mobileVal +
        '\n\nMessage:\n' + msgVal
      );

      if (contactFeedback) {
        contactFeedback.className = 'form-feedback is-visible is-success';
        contactFeedback.innerHTML =
          'Thank you, ' + escapeHtml(nameVal) + '. Your inquiry is ready to send. ' +
          '<a href="mailto:hr.ho@lidipl.com?subject=' + subject + '&body=' + body + '" style="text-decoration:underline;font-weight:700;">Send via Email (hr.ho@lidipl.com)</a>.';
      }
      contactForm.reset();
    });
  }

  /* 10. Copy-to-Clipboard Action Chips */
  document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
    var originalText = btn.textContent;
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy-text');
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          btn.textContent = 'Copied!';
          setTimeout(function () { btn.textContent = originalText; }, 1800);
        });
      }
    });
  });

  /* Keyboard shortcuts for overlays */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMobileDrawer();
      closeLightbox();
      window.closeForm();
    } else if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') showLightboxAt(lightboxIndex - 1);
      if (e.key === 'ArrowRight') showLightboxAt(lightboxIndex + 1);
    }
  });

  /* 11. Scroll Reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-revealed');
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
