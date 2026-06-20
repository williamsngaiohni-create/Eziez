/* ==========================================================================
   app-native.js — Logique native de l'application mobile EZIEZ Transport
   - Configure la barre d'état et masque le splash screen au chargement
   - Gère le bouton retour matériel (Android)
   - Ouvre les liens externes (Facebook, site web) dans le navigateur in-app
   - Laisse les liens tel: / wa.me / mailto: au système (appel, WhatsApp, mail)
   - Injecte une barre flottante de contact rapide (Appeler / WhatsApp / Réserver)
   Ce fichier ne s'exécute en mode natif que si Capacitor est présent ;
   sur le web classique il dégrade proprement.
   ========================================================================== */
(function () {
  'use strict';

  var PHONE = '+687838289';
  var WHATSAPP = 'https://wa.me/687838289';
  var isNative =
    typeof window.Capacitor !== 'undefined' &&
    window.Capacitor.isNativePlatform &&
    window.Capacitor.isNativePlatform();

  /* ---- Plugins natifs (chargés uniquement si disponibles) ---- */
  function plugin(name) {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
  }

  function setupStatusBar() {
    var StatusBar = plugin('StatusBar');
    if (!StatusBar) return;
    try {
      StatusBar.setStyle({ style: 'LIGHT' });
      if (window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android') {
        StatusBar.setBackgroundColor({ color: '#061b3a' });
      }
    } catch (e) {}
  }

  function hideSplash() {
    var SplashScreen = plugin('SplashScreen');
    if (!SplashScreen) return;
    try { SplashScreen.hide(); } catch (e) {}
  }

  /* ---- Bouton retour matériel (Android) ---- */
  function setupBackButton() {
    var App = plugin('App');
    if (!App) return;
    App.addListener('backButton', function (data) {
      if (window.history.length > 1 && data.canGoBack !== false) {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
  }

  /* ---- Liens externes -> navigateur in-app ---- */
  function isExternalHttp(href) {
    return /^https?:\/\//i.test(href);
  }
  function isSystemLink(href) {
    return /^(tel:|mailto:|sms:|whatsapp:)/i.test(href) || /wa\.me/i.test(href);
  }

  function setupLinkHandling() {
    if (!isNative) return;
    var Browser = plugin('Browser');
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';

      // Liens système (appel, WhatsApp, mail) : laisser le système gérer
      if (isSystemLink(href)) return;

      // Liens externes http(s) : ouvrir dans le navigateur in-app
      if (isExternalHttp(href)) {
        ev.preventDefault();
        if (Browser) {
          Browser.open({ url: href, presentationStyle: 'popover' });
        } else {
          window.open(href, '_blank');
        }
      }
      // Liens internes (.html) : navigation normale dans la WebView
    });
  }

  /* ---- Barre flottante de contact rapide ---- */
  function injectQuickBar() {
    // Pas de barre sur la page d'accès (gate) ni l'admin
    if (document.body.classList.contains('gate-page')) return;
    if (/admin\.html/i.test(window.location.pathname)) return;

    var bar = document.createElement('nav');
    bar.className = 'app-quickbar';
    bar.setAttribute('aria-label', 'Contact rapide');
    bar.innerHTML =
      '<a class="qb-call" href="tel:' + PHONE + '">📞 Appeler</a>' +
      '<a class="qb-whatsapp" href="' + WHATSAPP + '">💬 WhatsApp</a>' +
      '<a class="qb-book" href="reservation.html">🚗 Réserver</a>';
    document.body.appendChild(bar);
    document.body.classList.add('has-quickbar');
  }

  function init() {
    setupStatusBar();
    setupBackButton();
    setupLinkHandling();
    injectQuickBar();
    // Masquer le splash après un court délai pour un rendu fluide
    setTimeout(hideSplash, 300);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
