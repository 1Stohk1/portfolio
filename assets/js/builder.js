/**
 * Christian Peluso Portfolio — Live Scroll-Construction Engine
 * Smoothly drives continuous blueprint assembly (--p), scrollytelling layers,
 * HUD build telemetry, S.T.A.R. drawers, copy-to-clipboard, and mobile nav.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = root.classList.contains('reduced-motion');

  var buildPercentEl = document.getElementById('build-percent');
  var buildHudEl = buildPercentEl ? buildPercentEl.closest('.build-hud') : null;
  var footerStatusEl = document.getElementById('footer-build-status');
  var portraitFrame = document.querySelector('[data-hero-frame]');

  var headers = Array.prototype.slice.call(document.querySelectorAll('[data-build="header"]'));
  var modules = Array.prototype.slice.call(document.querySelectorAll('[data-build="module"]'));
  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-target]'));
  var spineNodes = Array.prototype.slice.call(document.querySelectorAll('[data-spine-target]'));

  var scrollyEl = document.querySelector('[data-systems-scrolly]');
  var systemSteps = scrollyEl
    ? Array.prototype.slice.call(scrollyEl.querySelectorAll('[data-layer-step]'))
    : [];
  var layerBtns = scrollyEl
    ? Array.prototype.slice.call(scrollyEl.querySelectorAll('[data-layer-btn]'))
    : [];
  var activeLayerNumEl = document.getElementById('active-layer-num');
  var activeLayerReadoutEl = document.getElementById('active-layer-readout');
  var activeLayerSignalEl = document.getElementById('active-layer-signal');

  var rafPending = false;
  var currentLayer = 1;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /* Trigger hero portrait blueprint scan once on boot */
  if (portraitFrame) {
    requestAnimationFrame(function () {
      portraitFrame.classList.add('is-booted');
    });
  }

  /* ------------------------------------------------------------------------
     1. SYSTEM ARCHITECTURE SCROLLYTELLING LAYER CONTROLLER
     ------------------------------------------------------------------------ */
  function setActiveLayer(layerNum) {
    if (!scrollyEl) return;
    layerNum = clamp(layerNum, 1, 4);
    currentLayer = layerNum;
    scrollyEl.setAttribute('data-active-layer', String(layerNum));

    if (activeLayerNumEl) {
      activeLayerNumEl.textContent = '0' + layerNum;
    }
    if (activeLayerSignalEl) {
      activeLayerSignalEl.textContent =
        layerNum === 4 ? 'ASSEMBLED 4/4 · COMPLETE' : 'ASSEMBLED ' + layerNum + '/4';
    }

    systemSteps.forEach(function (step) {
      var stepNum = parseInt(step.getAttribute('data-layer-step'), 10);
      step.classList.toggle('is-active', stepNum === layerNum);
      step.classList.toggle('is-built', stepNum <= layerNum);
      if (stepNum === layerNum && activeLayerReadoutEl) {
        activeLayerReadoutEl.textContent = step.getAttribute('data-layer-label') || '';
      }
    });

    layerBtns.forEach(function (btn) {
      var btnNum = parseInt(btn.getAttribute('data-layer-btn'), 10);
      var isActive = btnNum === layerNum;
      btn.classList.toggle('is-active', isActive);
      btn.classList.toggle('is-built', btnNum <= layerNum);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  layerBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetNum = parseInt(btn.getAttribute('data-layer-btn'), 10);
      setActiveLayer(targetNum);
      var matchingStep = scrollyEl.querySelector('[data-layer-step="' + targetNum + '"]');
      if (matchingStep) {
        var headerH = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 64;
        var isMobile = window.innerWidth < 960;
        var offset = isMobile ? headerH + 260 : headerH + 140;
        var top = matchingStep.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  systemSteps.forEach(function (step) {
    step.addEventListener('click', function () {
      var num = parseInt(step.getAttribute('data-layer-step'), 10);
      setActiveLayer(num);
    });
  });

  /* ------------------------------------------------------------------------
     2. CONTINUOUS SCROLL-SCRUBBED CONSTRUCTION ENGINE (60fps rAF)
     ------------------------------------------------------------------------ */
  function updateBuildProgress() {
    rafPending = false;

    var vh = window.innerHeight || 800;
    var docHeight = Math.max(
      document.documentElement.scrollHeight - vh,
      1
    );
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var scrollRatio = clamp(scrollY / docHeight, 0, 1);

    /* Update global progress bar & spine */
    root.style.setProperty('--scroll-progress', scrollRatio.toFixed(4));

    var pct = Math.round(scrollRatio * 100);
    if (buildPercentEl) {
      buildPercentEl.textContent = (pct < 10 ? '0' : '') + pct + '%';
    }
    if (buildHudEl) {
      buildHudEl.classList.toggle('is-complete', pct >= 96);
    }
    if (footerStatusEl) {
      footerStatusEl.textContent = pct >= 95 ? 'BUILD 100% · COMPILED' : 'BUILDING ' + pct + '%';
    }

    /* Compute per-element build ratio --p (0 -> 1) */
    if (!reducedMotion) {
      var startY = vh * 0.97;
      var endY = vh * 0.56;
      var span = Math.max(startY - endY, 120);

      headers.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var rawP = (startY - rect.top) / span;
        var p = clamp(rawP, 0, 1);
        el.style.setProperty('--p', p.toFixed(3));
        var isBuilt = p >= 0.82;
        el.classList.toggle('is-built', isBuilt);
        var meter = el.querySelector('[data-stage-status]');
        if (meter) {
          meter.textContent = isBuilt ? 'BUILT' : p > 0.05 ? 'ASSEMBLING ' + Math.round(p * 100) + '%' : 'STANDBY';
        }
      });

      modules.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        /* Bottom of page safeguard: ensure final modules complete cleanly at scroll bottom */
        var nearBottom = scrollRatio >= 0.96 && rect.top < vh * 0.98;
        var rawP = nearBottom ? 1 : (startY - rect.top) / span;
        var p = clamp(rawP, 0, 1);
        var eTop = clamp(p * 2.1, 0, 1);
        var eRight = clamp((p - 0.16) * 2.1, 0, 1);
        var eBottom = clamp((p - 0.32) * 2.1, 0, 1);
        var eLeft = clamp((p - 0.48) * 2.1, 0, 1);
        var drawOffset = 1 - clamp((p - 0.15) * 1.35, 0, 1);

        el.style.setProperty('--p', p.toFixed(3));
        el.style.setProperty('--e-top', eTop.toFixed(3));
        el.style.setProperty('--e-right', eRight.toFixed(3));
        el.style.setProperty('--e-bottom', eBottom.toFixed(3));
        el.style.setProperty('--e-left', eLeft.toFixed(3));
        el.style.setProperty('--draw-offset', drawOffset.toFixed(3));

        var isBuilt = p >= 0.85;
        el.classList.toggle('is-built', isBuilt);
        var badge = el.querySelector('[data-module-status]');
        if (badge) {
          badge.textContent = isBuilt ? 'BUILT' : p > 0.08 ? 'BUILDING ' + Math.round(p * 100) + '%' : 'DRAFTING';
        }
      });
    } else {
      headers.forEach(function (el) {
        el.style.setProperty('--p', '1');
        el.classList.add('is-built');
        var meter = el.querySelector('[data-stage-status]');
        if (meter) meter.textContent = 'BUILT';
      });
      modules.forEach(function (el) {
        el.style.setProperty('--p', '1');
        el.style.setProperty('--e-top', '1');
        el.style.setProperty('--e-right', '1');
        el.style.setProperty('--e-bottom', '1');
        el.style.setProperty('--e-left', '1');
        el.style.setProperty('--draw-offset', '0');
        el.classList.add('is-built');
        var badge = el.querySelector('[data-module-status]');
        if (badge) badge.textContent = 'BUILT';
      });
    }

    /* Update Scrollytelling 4-Layer Architecture Stack */
    if (scrollyEl && systemSteps.length) {
      var activationBand = window.innerWidth < 960 ? vh * 0.62 : vh * 0.48;
      var bestLayer = 1;
      systemSteps.forEach(function (step) {
        var rect = step.getBoundingClientRect();
        if (rect.top <= activationBand) {
          bestLayer = parseInt(step.getAttribute('data-layer-step'), 10);
        }
      });
      if (bestLayer !== currentLayer) {
        setActiveLayer(bestLayer);
      }
    }

    /* Update Active & Built Stage Indicators in Header Nav & Desktop Spine */
    if (stages.length) {
      var activeStage = stages[0].getAttribute('data-stage');
      var builtStages = {};
      var triggerLine = vh * 0.42;

      stages.forEach(function (stage) {
        var rect = stage.getBoundingClientRect();
        var id = stage.getAttribute('data-stage');
        if (rect.top <= triggerLine) {
          activeStage = id;
          builtStages[id] = true;
        }
      });

      if (scrollRatio >= 0.97) {
        var lastId = stages[stages.length - 1].getAttribute('data-stage');
        activeStage = lastId;
        builtStages[lastId] = true;
      }

      navLinks.forEach(function (link) {
        var target = link.getAttribute('data-nav-target');
        link.classList.toggle('is-active', target === activeStage);
        link.classList.toggle('is-built', Boolean(builtStages[target]));
      });

      spineNodes.forEach(function (node) {
        var target = node.getAttribute('data-spine-target');
        node.classList.toggle('is-active', target === activeStage);
        node.classList.toggle('is-built', Boolean(builtStages[target]));
      });
    }
  }

  function scheduleUpdate() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateBuildProgress);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  /* Clickable Spine Nodes on Wide Desktop */
  spineNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      var id = node.getAttribute('data-spine-target');
      var targetEl = document.getElementById(id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  var navToggle = document.getElementById('nav-toggle');
  var mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileDrawer.hidden = !open;
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. IN-PAGE S.T.A.R. CASE STUDY DRAWERS
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-star-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var drawerId = btn.getAttribute('aria-controls');
      var drawer = drawerId ? document.getElementById(drawerId) : null;
      if (!drawer) return;

      var isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      drawer.hidden = isExpanded;

      var labelSpan = btn.querySelector('span:first-child');
      if (labelSpan) {
        labelSpan.textContent = isExpanded ? 'Inspect S.T.A.R. Brief' : 'Close S.T.A.R. Brief';
      }
      scheduleUpdate();
    });
  });

  /* ------------------------------------------------------------------------
     5. ONE-CLICK COPY EMAIL
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email');
      var label = btn.querySelector('[data-copy-label]');
      var feedback = document.getElementById('copy-feedback');

      function confirmCopied() {
        if (label) label.textContent = 'Copied ✓';
        if (feedback) feedback.textContent = 'Email address copied to clipboard.';
        setTimeout(function () {
          if (label) label.textContent = 'Copy Address';
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(confirmCopied).catch(function () {
          fallbackCopy(email, confirmCopied);
        });
      } else {
        fallbackCopy(email, confirmCopied);
      }
    });
  });

  function fallbackCopy(text, onDone) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (e) {
      /* no-op */
    }
    document.body.removeChild(input);
  }

  /* Initial sync */
  setActiveLayer(1);
  updateBuildProgress();
})();
