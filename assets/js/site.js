(() => {
  'use strict';

  const DEFAULT_PHONE = '254702874196';
  let activePhone = DEFAULT_PHONE;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const fallbackSite = {
    brand: {
      name: 'Sultan Photo Video Arts',
      phoneDisplay: '+254 702 874 196',
      phoneInternational: DEFAULT_PHONE,
      whatsappMessage: 'Hello Sultan Photo Video Arts, I would like to make an enquiry.'
    },
    hero: {
      eyebrow: 'THE ART OF PRESERVING WHAT MATTERS',
      title: 'Every moment has a story.',
      intro: 'We turn fleeting moments into photographs and films you will return to for a lifetime.',
      backgroundImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=88'
    },
    about: {
      description: 'We believe the best visual work does more than document what happened. It brings you back to how it felt. Our approach combines attentive storytelling, considered composition and professional production from the first conversation to the final edit.'
    },
    socials: []
  };

  const safeUrl = (value, fallback = '#') => {
    if (typeof value !== 'string' || !value.trim()) return fallback;
    try {
      const url = new URL(value, window.location.origin);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : fallback;
    } catch { return fallback; }
  };

  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const whatsappUrl = (phone, message) => {
    const digits = String(phone || DEFAULT_PHONE).replace(/\D/g, '') || DEFAULT_PHONE;
    return `https://wa.me/${digits}?text=${encodeURIComponent(message || fallbackSite.brand.whatsappMessage)}`;
  };

  const setExternalLink = (element, url) => {
    if (!element) return;
    element.href = safeUrl(url);
    element.target = '_blank';
    element.rel = 'noopener noreferrer';
  };

  const buildSocials = (socials) => {
    const root = $('#social-links');
    if (!root || !Array.isArray(socials)) return;
    const active = socials.filter((item) => item && item.enabled !== false && item.name && item.url);
    if (!active.length) return;
    root.innerHTML = active.map((item) => `<a href="${escapeHTML(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.name)} ↗</a>`).join('');
  };

  const categorySlug = (value) => String(value || 'Other').trim();

  const openPortfolioItem = (item) => {
    const dialog = $('#media-dialog');
    const content = $('#dialog-content');
    const caption = $('#dialog-caption');
    if (!dialog || !content) return;

    content.replaceChildren();
    caption.textContent = item.title || '';
    const mediaType = String(item.mediaType || 'image').toLowerCase();
    const mediaFile = item.videoFile || '';
    const videoUrl = item.videoUrl || '';
    const cover = item.cover || '';

    if (mediaType === 'video' && mediaFile) {
      const video = document.createElement('video');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.src = safeUrl(mediaFile, mediaFile);
      if (cover) video.poster = safeUrl(cover, cover);
      content.append(video);
    } else if (mediaType === 'video' && videoUrl) {
      const embed = toVideoEmbed(videoUrl);
      if (embed) {
        const iframe = document.createElement('iframe');
        iframe.src = embed;
        iframe.title = item.title || 'Video portfolio item';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        content.append(iframe);
      } else {
        const link = document.createElement('a');
        link.href = safeUrl(videoUrl);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'text-link';
        link.textContent = 'Watch video in a new tab ↗';
        content.append(link);
      }
    } else if (cover) {
      const image = document.createElement('img');
      image.src = safeUrl(cover, cover);
      image.alt = item.title || 'Sultan Photo Video Arts portfolio image';
      content.append(image);
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
  };

  const toVideoEmbed = (rawUrl) => {
    try {
      const url = new URL(rawUrl);
      const host = url.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(url.pathname.slice(1))}?autoplay=1`;
      if (host.endsWith('youtube.com')) {
        const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
        if (id && !['watch', 'shorts', 'live'].includes(id)) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
        const shortId = url.pathname.split('/').filter(Boolean).pop();
        if (shortId && ['shorts', 'live', 'embed'].includes(url.pathname.split('/').filter(Boolean)[0])) {
          return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(shortId)}?autoplay=1`;
        }
      }
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const id = url.pathname.split('/').filter(Boolean).pop();
        if (id) return `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1`;
      }
      return '';
    } catch { return ''; }
  };

  const renderPortfolio = (portfolio) => {
    const grid = $('#portfolio-grid');
    const filters = $('#portfolio-filters');
    const count = $('#work-count');
    if (!grid || !filters) return;
    const items = Array.isArray(portfolio?.items) ? portfolio.items.filter((item) => item && item.title && item.cover) : [];

    if (!items.length) {
      grid.innerHTML = `<div class="portfolio-empty"><span class="empty-mark">S</span><p>THE NEXT STORY COULD BE YOURS</p><h3>Our featured work is<br><em>being curated.</em></h3><span>Visit again soon — or start a conversation and ask to see selected work.</span><a class="text-link" href="${whatsappUrl(DEFAULT_PHONE, 'Hello, please share some of your recent work.')}">Ask to view our work <b>↗</b></a></div>`;
      filters.innerHTML = '';
      if (count) count.textContent = 'PORTFOLIO UPDATES COMING SOON';
      return;
    }

    const categories = ['All', ...new Set(items.map((item) => categorySlug(item.category)).filter(Boolean))];
    filters.innerHTML = categories.map((category, index) => `<button class="filter-button${index === 0 ? ' active' : ''}" type="button" data-filter="${escapeHTML(category)}" aria-pressed="${index === 0}">${escapeHTML(category)}</button>`).join('');
    if (count) count.textContent = `${items.length} ${items.length === 1 ? 'PROJECT' : 'PROJECTS'} / SELECTED WORK`;

    const draw = (category) => {
      const visible = category === 'All' ? items : items.filter((item) => categorySlug(item.category) === category);
      grid.innerHTML = visible.map((item, index) => {
        const isVideo = String(item.mediaType || '').toLowerCase() === 'video' || item.videoFile || item.videoUrl;
        return `<button class="portfolio-card" type="button" data-item-index="${items.indexOf(item)}" aria-label="Open ${escapeHTML(item.title)}">
          <img src="${escapeHTML(safeUrl(item.cover, item.cover))}" alt="${escapeHTML(item.alt || item.title)}" loading="lazy">
          <span class="portfolio-open" aria-hidden="true">${isVideo ? '▶' : '↗'}</span>
          <span class="portfolio-card-copy"><small>${escapeHTML(item.category || 'Selected work')}${item.year ? ` · ${escapeHTML(item.year)}` : ''}</small><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description || '')}</p></span>
        </button>`;
      }).join('');
      if (!visible.length) grid.innerHTML = '<p class="portfolio-note">No projects in this category yet.</p>';
      $$('.portfolio-card', grid).forEach((card) => card.addEventListener('click', () => {
        const item = items[Number(card.dataset.itemIndex)];
        if (item) openPortfolioItem(item);
      }));
    };

    filters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      $$('.filter-button', filters).forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle('active', active);
        filter.setAttribute('aria-pressed', String(active));
      });
      draw(button.dataset.filter);
    });
    draw('All');
  };

  const applySiteSettings = (site) => {
    const brand = { ...fallbackSite.brand, ...(site.brand || {}) };
    const hero = { ...fallbackSite.hero, ...(site.hero || {}) };
    const about = { ...fallbackSite.about, ...(site.about || {}) };

    if ($('#hero-eyebrow')) $('#hero-eyebrow').textContent = hero.eyebrow || fallbackSite.hero.eyebrow;
    if ($('#hero-title')) {
      const title = hero.title || fallbackSite.hero.title;
      const parts = title.split(/\s+/);
      const last = parts.pop() || 'story.';
      $('#hero-title').innerHTML = `${escapeHTML(parts.join(' '))}<br><em>${escapeHTML(last)}</em>`;
    }
    if ($('#hero-intro')) $('#hero-intro').textContent = hero.intro || fallbackSite.hero.intro;
    if (hero.backgroundImage) $('.hero-image').style.backgroundImage = `url("${safeUrl(hero.backgroundImage, fallbackSite.hero.backgroundImage)}")`;
    if ($('#about-description')) $('#about-description').textContent = about.description || fallbackSite.about.description;

    const waMessage = brand.whatsappMessage || fallbackSite.brand.whatsappMessage;
    activePhone = String(brand.phoneInternational || DEFAULT_PHONE).replace(/\D/g, '') || DEFAULT_PHONE;
    const waLink = whatsappUrl(activePhone, waMessage);
    $$('#whatsapp-float, .nav-cta, .hero-actions .button-ghost, .footer-bottom>a').forEach((link) => setExternalLink(link, waLink));
    const phoneLink = $('.contact-details a');
    if (phoneLink) {
      phoneLink.href = `tel:+${String(brand.phoneInternational || DEFAULT_PHONE).replace(/\D/g, '')}`;
      const number = $('strong', phoneLink);
      if (number) number.textContent = brand.phoneDisplay || fallbackSite.brand.phoneDisplay;
    }
    const portfolioEmptyLink = $('.portfolio-empty .text-link');
    if (portfolioEmptyLink) setExternalLink(portfolioEmptyLink, whatsappUrl(brand.phoneInternational, 'Hello, please share some of your recent work.'));
    buildSocials(site.socials);
  };

  const wireForm = () => {
    const form = $('#enquiry-form');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const service = String(data.get('service') || '').trim();
      if (!name || !service) {
        form.reportValidity();
        return;
      }
      const date = String(data.get('date') || '').trim();
      const location = String(data.get('location') || '').trim();
      const message = String(data.get('message') || '').trim();
      const lines = [
        'Hello Sultan Photo Video Arts, I would like to make a booking enquiry.',
        `Name: ${name}`,
        `Service: ${service}`,
        date ? `Event date: ${date}` : '',
        location ? `Location: ${location}` : '',
        message ? `More details: ${message}` : ''
      ].filter(Boolean);
      const url = whatsappUrl(activePhone, lines.join('\n'));
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  };

  const wireNavigation = () => {
    const toggle = $('.menu-toggle');
    const nav = $('#main-nav');
    if (!toggle || !nav) return;
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('open');
      document.body.classList.remove('menu-open');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    });
    $$('a', nav).forEach((link) => link.addEventListener('click', close));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  };

  const wireDialog = () => {
    const dialog = $('#media-dialog');
    const close = $('#dialog-close');
    if (!dialog || !close) return;
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => $('#dialog-content').replaceChildren());
  };

  const loadContent = async () => {
    try {
      const [siteResponse, portfolioResponse] = await Promise.all([
        fetch('content/site.json', { cache: 'no-cache' }),
        fetch('content/portfolio.json', { cache: 'no-cache' })
      ]);
      const site = siteResponse.ok ? await siteResponse.json() : fallbackSite;
      const portfolio = portfolioResponse.ok ? await portfolioResponse.json() : { items: [] };
      applySiteSettings(site);
      renderPortfolio(portfolio);
    } catch (error) {
      console.warn('Using built-in site content because editable content could not be loaded.', error);
      applySiteSettings(fallbackSite);
      renderPortfolio({ items: [] });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    $('#year').textContent = String(new Date().getFullYear());
    wireNavigation();
    wireForm();
    wireDialog();
    // Prefill form service when visitors choose a service card.
    $$('[data-service-link]').forEach((link) => link.addEventListener('click', () => {
      const select = $('#service-choice');
      const requested = link.dataset.serviceLink;
      if (select && requested) {
        const option = [...select.options].find((item) => item.value === requested || item.textContent === requested);
        if (option) select.value = option.value;
      }
    }));
    loadContent();
  });
})();
