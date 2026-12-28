/* Orange Mana — Interactive Workflow, Mobile Navigation, Copy Email & Reveal */

(() => {
  'use strict';

  // 1. Mobile Navigation Drawer
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('nav-menu');
  const iconOpen = navToggle ? navToggle.querySelector('.icon-open') : null;
  const iconClose = navToggle ? navToggle.querySelector('.icon-close') : null;

  function setMenuOpen(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.classList.toggle('is-open', open);
    if (iconOpen && iconClose) {
      iconOpen.style.display = open ? 'none' : 'block';
      iconClose.style.display = open ? 'block' : 'none';
    }
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // 2. Interactive Workflow Explorer Tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-panel]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const statusLabel = document.getElementById('inspector-stage-label');
  const statusState = document.getElementById('inspector-stage-state');

  const stageMeta = {
    'workflow-panel-1': { label: 'STAGE 01 / CATALOG NORMALIZATION', state: 'SKU INDEXED' },
    'workflow-panel-2': { label: 'STAGE 02 / MARKET PRICING', state: 'LIVE SIGNALS' },
    'workflow-panel-3': { label: 'STAGE 03 / FULFILLMENT SYNC', state: 'CHANNEL READY' },
  };

  function activateTab(nextTab, moveFocus = false) {
    const targetId = nextTab.getAttribute('data-panel');

    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });

    if (targetId && stageMeta[targetId]) {
      if (statusLabel) statusLabel.textContent = stageMeta[targetId].label;
      if (statusState) statusState.textContent = stageMeta[targetId].state;
    }

    if (moveFocus) {
      nextTab.focus();
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      let nextIndex = -1;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex >= 0) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });

  // 3. One-Click Copy Email Button
  const copyBtn = document.getElementById('copy-email-btn');
  const copyFeedback = document.getElementById('copy-email-feedback');
  const contactEmail = 'hello@orangemana.com';
  let resetTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(contactEmail);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = contactEmail;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copyFeedback) {
        copyFeedback.textContent = copied
          ? 'Copied hello@orangemana.com to clipboard.'
          : 'Email address: hello@orangemana.com';
      }

      const labelEl = copyBtn.querySelector('.copy-btn-label');
      if (labelEl && copied) {
        labelEl.textContent = 'Copied';
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (labelEl) labelEl.textContent = 'Copy Email';
        if (copyFeedback) copyFeedback.textContent = '';
      }, 2800);
    });
  }

  // 4. Subtle Scroll Reveal
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }
})();
