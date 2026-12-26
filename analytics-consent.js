'use strict';

(() => {
  const measurementId = 'G-EQNK329GT4';
  const storageKey = 'inkjoy_analytics_consent';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const analyticsPage = document.body.hasAttribute('data-analytics-page');
  let tagLoaded = false;

  function savedChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(storageKey));
      return choice && ['allow', 'decline'].includes(choice.value) && Date.now() - choice.time < maxAge ? choice.value : null;
    } catch (error) {
      return null;
    }
  }

  function removeAnalyticsCookies() {
    document.cookie.split(';').forEach(part => {
      const name = part.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) return;
      for (const domain of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax';
      }
    });
  }

  function loadAnalytics() {
    if (!analyticsPage || savedChoice() !== 'allow') return;
    window['ga-disable-' + measurementId] = false;
    const source = window.inkjoyAnalyticsSource;
    const pageLocation = new URL('/links/', location.origin);
    if (source) {
      pageLocation.searchParams.set('utm_source', source);
      pageLocation.searchParams.set('utm_medium', 'social');
      pageLocation.searchParams.set('utm_campaign', 'profile');
    }
    if (tagLoaded) {
      window.gtag('event', 'page_view', {page_location: pageLocation.href, page_referrer: ''});
      return;
    }
    tagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      page_location: pageLocation.href,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(tag);
  }

  function choose(value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({value, time: Date.now()}));
    } catch (error) {
      if (value === 'allow') return;
    }
    if (value === 'decline') {
      window['ga-disable-' + measurementId] = true;
      removeAnalyticsCookies();
    }
    panel.hidden = true;
    loadAnalytics();
  }

  const panel = document.createElement('section');
  panel.className = 'consent-panel';
  panel.setAttribute('aria-label', 'Analytics preferences / Statistik-Einstellungen');
  panel.innerHTML = '<strong>Analytics / Statistik</strong><p>May we use Google Analytics to understand visits to this link page? Google may process data outside the EU. <a href="/privacy.html">Privacy details</a>.</p><p>Dürfen wir Google Analytics für diese Linkseite verwenden? Google kann Daten außerhalb der EU verarbeiten. <a href="/privacy.html">Datenschutzhinweise</a>.</p><div class="consent-actions"><button type="button" data-choice="allow">Allow / Zustimmen</button><button type="button" data-choice="decline">Decline / Ablehnen</button></div>';
  panel.hidden = true;
  document.body.appendChild(panel);
  panel.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => choose(button.dataset.choice)));
  document.querySelectorAll('[data-open-analytics-settings]').forEach(button => button.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); }));
  const choice = savedChoice();
  if (analyticsPage && !choice) panel.hidden = false;
  if (choice === 'allow') loadAnalytics();
  const steam = document.getElementById('steam-link');
  if (steam) steam.addEventListener('click', () => {
    if (savedChoice() === 'allow' && typeof window.gtag === 'function') {
      window.gtag('event', 'steam_click', {source_platform: window.inkjoyAnalyticsSource || 'direct', transport_type: 'beacon'});
    }
  });
})();
