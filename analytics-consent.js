'use strict';

(() => {
  const measurementId = 'G-EQNK329GT4';
  const storageKey = 'inkjoy_analytics_consent';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const allowedSources = new Set(['tiktok', 'instagram', 'youtube', 'facebook']);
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
    if (savedChoice() !== 'allow') return;
    window['ga-disable-' + measurementId] = false;
    const requested = new URLSearchParams(location.search).get('utm_source');
    const source = window.inkjoyAnalyticsSource || (allowedSources.has(requested) ? requested : null);
    const paths = new Set(['/', '/links/', '/imprint.html', '/privacy.html', '/press/']);
    const pageLocation = new URL(paths.has(location.pathname) ? location.pathname : '/', location.origin);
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
  const german = navigator.language.toLowerCase().startsWith('de');
  panel.className = 'consent-panel';
  panel.lang = german ? 'de' : 'en';
  panel.setAttribute('aria-label', german ? 'Statistik-Einstellungen' : 'Analytics preferences');
  panel.innerHTML = german
    ? '<strong>Hilf mir zu verstehen, wo Spieler Vertical Quest entdecken</strong><p>Dürfen wir Google-Analytics-Cookies für Besuche und Steam-Klicks verwenden? Google kann Daten außerhalb der EU verarbeiten. Du kannst deine Wahl jederzeit ändern. <a href="/privacy.html">Datenschutz</a>.</p><div class="consent-actions"><button type="button" data-choice="allow">Statistik erlauben</button><button type="button" data-choice="decline">Ablehnen</button></div>'
    : '<strong>Help me understand where players find Vertical Quest</strong><p>May we use Google Analytics cookies to measure visits and Steam clicks? Google may process data outside the EU. You can change your choice anytime. <a href="/privacy.html">Privacy details</a>.</p><div class="consent-actions"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="decline">Decline analytics</button></div>';
  panel.hidden = true;
  document.body.appendChild(panel);
  const footer = document.querySelector('.site-footer');
  if (footer && !footer.querySelector('[data-open-analytics-settings]')) {
    const settings = document.createElement('button');
    settings.className = 'privacy-settings';
    settings.type = 'button';
    settings.dataset.openAnalyticsSettings = '';
    settings.textContent = 'Analytics settings / Statistik-Einstellungen';
    footer.appendChild(settings);
  }
  panel.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => choose(button.dataset.choice)));
  document.querySelectorAll('[data-open-analytics-settings]').forEach(button => button.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); }));
  const choice = savedChoice();
  if (!choice) panel.hidden = false;
  if (choice === 'allow') loadAnalytics();
  const steam = document.getElementById('steam-link');
  if (steam) steam.addEventListener('click', () => {
    if (savedChoice() === 'allow' && typeof window.gtag === 'function') {
      window.gtag('event', 'steam_click', {source_platform: window.inkjoyAnalyticsSource || 'direct', transport_type: 'beacon'});
    }
  });
})();
