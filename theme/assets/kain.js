import { CartLinesUpdateEvent } from '@shopify/events';
import { getIntersectionRoot } from '@theme/scroll-container';

const routes = typeof Theme !== 'undefined' ? Theme.routes : { cart_add_url: '/cart/add.js', cart_url: '/cart' };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function observeReveals(root = document) {
  const items = root.querySelectorAll('.kn-reveal:not(.is-in)');
  if (!items.length) return;
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
  );
  items.forEach((el) => io.observe(el));
}

class KnHighlights extends HTMLElement {
  connectedCallback() {
    this.links = [...this.querySelectorAll('.kn-hl__link')];
    this.frames = [...this.querySelectorAll('.kn-hl__frame')];
    for (const link of this.links) {
      link.addEventListener('pointerenter', () => this.activate(link.dataset.index));
      link.addEventListener('focus', () => this.activate(link.dataset.index));
    }
  }

  activate(index) {
    if (this.dataset.active === index) return;
    this.dataset.active = index;
    this.links.forEach((el) => el.classList.toggle('is-active', el.dataset.index === index));
    this.frames.forEach((el) => el.classList.toggle('is-active', el.dataset.index === index));
  }
}

class KnRecentlyViewed extends HTMLElement {
  connectedCallback() {
    const ids = JSON.parse(localStorage.getItem('viewedProducts') || '[]').filter((id) => id && id !== this.dataset.exclude);
    if (!ids.length) return;
    const slot = this.querySelector('.kn-rv__slot');
    slot.innerHTML = `<ul class="kn-rv__list" role="list" aria-hidden="true">${'<li><span class="kn-card"><span class="kn-card__media"></span><span class="kn-card__meta">&nbsp;</span></span></li>'.repeat(Math.min(ids.length, 4))}</ul>`;
    this.hidden = false;
    const url = new URL(this.dataset.searchUrl, location.origin);
    url.searchParams.set('q', ids.map((id) => `id:${id}`).join(' OR '));
    url.searchParams.set('resources[type]', 'product');
    url.searchParams.set('section_id', this.dataset.section);
    const load = () =>
      fetch(url)
        .then((res) => (res.ok ? res.text() : ''))
        .then((html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const list = doc.querySelector('.kn-rv__list');
          if (!list || !list.children.length) {
            this.hidden = true;
            return;
          }
          slot.replaceWith(list);
        })
        .catch(() => {});
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      }, { root: getIntersectionRoot(), rootMargin: '1200px 0px' });
      io.observe(this.parentElement || this);
    } else {
      load();
    }
  }
}

function openDialog(trigger) {
  const dialog = document.getElementById(trigger.dataset.knOpen);
  if (!dialog) return;
  if (trigger.dataset.knTab) selectTab(dialog, Number(trigger.dataset.knTab));
  dialog.showModal();
  document.documentElement.classList.add('kn-locked');
  dialog.addEventListener('close', () => document.documentElement.classList.remove('kn-locked'), { once: true });
}

function selectTab(scope, index) {
  const tabs = [...scope.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab, i) => {
    const on = i === index;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) panel.hidden = !on;
  });
  return tabs[index];
}

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-kn-open]');
  if (opener) {
    openDialog(opener);
    return;
  }
  const closer = event.target.closest('[data-kn-close]');
  if (closer) {
    closer.closest('dialog')?.close();
    return;
  }
  if (event.target instanceof HTMLDialogElement && event.target.classList.contains('kn-drawer')) {
    event.target.close();
    return;
  }
  const tab = event.target.closest('.kn-tabs [role="tab"]');
  if (tab) {
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
    selectTab(tab.closest('dialog') || document, tabs.indexOf(tab));
    return;
  }
  const add = event.target.closest('[data-kn-upsell]');
  if (add) addUpsell(add);
});

document.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    const drawer = document.querySelector('dialog.kn-drawer[open]');
    if (!drawer) return;
    event.preventDefault();
    event.stopPropagation();
    drawer.close();
  },
  { capture: true }
);

document.addEventListener('keydown', (event) => {
  const tab = event.target.closest?.('.kn-tabs [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
  let i = tabs.indexOf(tab);
  if (event.key === 'ArrowRight') i = (i + 1) % tabs.length;
  if (event.key === 'ArrowLeft') i = (i - 1 + tabs.length) % tabs.length;
  if (event.key === 'Home') i = 0;
  if (event.key === 'End') i = tabs.length - 1;
  event.preventDefault();
  selectTab(tab.closest('dialog') || document, i)?.focus();
});

async function addUpsell(button) {
  const sectionIds = [...document.querySelectorAll('cart-items-component')]
    .map((el) => el.dataset.sectionId)
    .filter(Boolean);
  button.setAttribute('aria-busy', 'true');
  const deferred = CartLinesUpdateEvent.createPromise();
  button.dispatchEvent(
    new CartLinesUpdateEvent({
      action: 'add',
      context: 'product',
      lines: [{ merchandiseId: button.dataset.knUpsell, quantity: 1 }],
      promise: deferred.promise,
    })
  );
  try {
    const res = await fetch(routes.cart_add_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        items: [{ id: Number(button.dataset.knUpsell), quantity: 1 }],
        sections: sectionIds.join(','),
        sections_url: location.pathname,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.description || 'Could not add');
    const cart = await fetch(`${routes.cart_url}.js`).then((r) => r.json());
    deferred.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: {
        items: cart.items,
        itemCount: cart.item_count,
        sections: data.sections,
        source: 'kain-upsell',
        didError: false,
      },
    });
  } catch (error) {
    deferred.reject(error);
    button.removeAttribute('aria-busy');
  }
}

function bindNewsletter(form) {
  const input = form.querySelector('input[type="email"]');
  const error = form.querySelector('.kn-news__error');
  const fine = form.querySelector('[data-kn-news-fine]');
  const button = form.querySelector('button[type="submit"]');
  if (!input || !error || !button || form.dataset.knBound) return;
  form.dataset.knBound = 'true';
  const section = form.closest('.kn-news');
  const fineText = fine ? fine.textContent : '';
  let resetTimer = 0;

  const setError = (message) => {
    error.textContent = message;
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };

  const setBusy = (busy) => {
    clearTimeout(resetTimer);
    if (busy) button.setAttribute('aria-busy', 'true');
    else button.removeAttribute('aria-busy');
    if (fine) fine.textContent = busy ? section?.dataset.sending || fineText : fineText;
    if (busy) resetTimer = setTimeout(() => setBusy(false), 12000);
  };

  form.addEventListener(
    'submit',
    (event) => {
      input.value = input.value.trim();
      if (!input.checkValidity()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setError(section?.dataset.invalid || input.validationMessage);
        input.focus();
        return;
      }
      if (button.getAttribute('aria-busy') === 'true') {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      setError('');
      setBusy(true);
    },
    { capture: true }
  );

  input.addEventListener('input', () => {
    if (!error.hidden && input.checkValidity()) setError('');
  });

  window.addEventListener('pageshow', () => setBusy(false));
}

document.querySelectorAll('form[data-kn-news]').forEach(bindNewsletter);
document.addEventListener('shopify:section:load', (event) => event.target.querySelectorAll('form[data-kn-news]').forEach(bindNewsletter));

customElements.define('kn-highlights', KnHighlights);
customElements.define('kn-recently-viewed', KnRecentlyViewed);

observeReveals();
document.addEventListener('shopify:section:load', (event) => observeReveals(event.target));
