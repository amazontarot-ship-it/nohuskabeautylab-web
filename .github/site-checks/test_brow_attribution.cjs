'use strict';
// Las cuatro plantillas reales en memoria; eventos simulados, sin red ni envíos.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {render, route} = require('./brow_languages.cjs');
const code = ['rediseno/js/site.js', 'nohuska-conversiones.js'].map(file =>
  fs.readFileSync(path.join(__dirname, '../assets', file), 'utf8'));

function element(tag = '') {
  const dataset = {};
  for (const [, key, value] of tag.matchAll(/data-([\w-]+)="([^"]*)"/g)) {
    dataset[key.replace(/-(.)/g, (_, c) => c.toUpperCase())] = value;
  }
  const listeners = [];
  const href = tag.match(/href="([^"]+)"/)?.[1];
  return {
    dataset, href, original: href,
    addEventListener(name, fn) { if (name === 'click') listeners.push(fn); },
    click() { listeners.forEach(fn => fn()); },
    setAttribute(key, value) { this[key] = value; }
  };
}

function check(city, lang, referrer, source) {
  const html = render(city, lang);
  const isEn = lang === 'en';
  assert(html.includes('lang="' + lang + '"'));
  assert(html.includes('data-inline-consent="true"'));
  assert(!html.includes('nohuska-recorrido.js'));
  assert(html.includes(isEn ? 'Your privacy' : 'La teva privacitat'));
  assert(html.includes(isEn ? 'Cookie settings' : 'Configura les galetes'));
  assert(html.includes(isEn ? '>Accept<' : '>Accepta<'));
  assert(html.includes(isEn ? '>Decline<' : '>Rebutja<'));
  const links = html.match(/<a [^>]+href="(?:tel:|https:\/\/wa\.me\/)[^>]+/g).map(element);
  const wa = links.filter(a => a.href.startsWith('https:'));
  const tel = links.filter(a => a.href.startsWith('tel:'));
  assert(wa.length && tel.length);
  const choices = html.match(/<button [^>]*data-cookie-choice="[^"]+"[^>]*>/g).map(element);
  const banner = element(html.match(/<div [^>]*data-inline-consent="true"[^>]*>/)[0]);
  banner.querySelectorAll = () => choices;
  const toggle = element(), settings = element();
  const nav = {addEventListener() {}, classList: {toggle(_, value) { this.open = value; }, contains() { return this.open; }}};
  const heading = {};
  const price = {textContent: html.match(/<h3>([^<]+)<\/h3>/)[1], querySelector: () => null};
  const scripts = [];
  const document = {
    documentElement: {lang, classList: {add() {}}},
    referrer, body: element(html.match(/<body [^>]*>/)[0]), cookie: '',
    head: {appendChild(node) { scripts.push(node); }}, createElement: element,
    addEventListener() {},
    getElementById: id => id === 'nohuska-cookie-banner' ? banner : null,
    querySelector: s => ({'[data-nav]': nav, '[data-menu-toggle]': toggle, 'main h1': heading})[s],
    querySelectorAll(s) {
      if (s === '[data-cookie-open]') return [settings];
      if (s.startsWith('main h3,')) return [price];
      if (s.includes('wa.me')) return wa;
      if (s.includes('tel:')) return tel;
      return [];
    }
  };
  let observer;
  const storage = () => ({values: new Map(), getItem(k) { return this.values.get(k); },
    setItem(k,v) { this.values.set(k,v); }, removeItem(k) { this.values.delete(k); }});
  const window = {
    location: new URL('https://nohuska.com' + route(city, lang) + '?sede=' + (city === 'granollers' ? 'barcelona' : 'granollers')),
    localStorage: storage(), sessionStorage: storage(), addEventListener() {},
    IntersectionObserver: class {
      constructor(callback, options) { if (options.threshold) observer = this; this.notify = callback; this.targets = []; }
      observe(node) { this.targets.push(node); }
      unobserve() {}
      disconnect() {}
    }
  };
  const context = vm.createContext({window, document, URL, URLSearchParams, IntersectionObserver: window.IntersectionObserver,
    matchMedia: () => ({addEventListener() {}})});
  code.forEach(script => vm.runInContext(script, context));
  toggle.click();
  assert.equal(toggle['aria-label'], isEn ? 'Close menu' : 'Tanca el menú');
  toggle.click();
  assert.equal(toggle['aria-label'], isEn ? 'Open menu' : 'Obre el menú');
  const choose = state => choices.find(b => b.dataset.cookieChoice === state).click();
  const events = () => Array.from(window.dataLayer || []).filter(entry => entry[0] === 'event');
  for (const a of wa) {
    const original = new URL(a.original).searchParams.get('text');
    const expected = 'WEB-' + [a.dataset.service, city, lang].join('-').toUpperCase() + '-DIRECTO-O-DESCONOCIDO';
    assert(original.endsWith(expected), original);
    const url = new URL(a.href);
    assert.equal(url.origin + url.pathname, 'https://wa.me/34624011715');
    assert.equal(url.searchParams.get('text'), original.replace(/DIRECTO-O-DESCONOCIDO$/, source.toUpperCase()));
  }
  assert.equal(banner.hidden, false);
  links.forEach(a => a.click());
  choose('denied');
  links.forEach(a => a.click());
  assert.equal(scripts.length, 0);
  assert.equal(window.sessionStorage.values.size, 0);
  assert.equal(events().length, 0);
  assert(!observer);
  settings.click();
  assert.equal(banner.hidden, false);
  choose('granted');
  assert.equal(scripts.length, 1);
  assert.deepEqual(observer.targets, [heading, price]);
  observer.notify(observer.targets.map(target => ({target, isIntersecting:true, intersectionRatio:1})), observer);
  assert.deepEqual(events().map(e => e[1]), ['view_treatment', 'view_prices']);
  for (const a of links) {
    const before = events().length;
    a.click();
    const clicked = events().slice(before);
    const want = a.href.startsWith('tel:') ? ['click_call'] : ['click_whatsapp'];
    if (a.dataset.contactIntent === 'appointment') want.push('booking_start');
    assert.deepEqual(clicked.map(e => e[1]), want);
    for (const [,, data] of clicked) {
      assert.equal(data.contact_intent, a.dataset.contactIntent);
      assert.equal(data.service, a.dataset.service || 'laminado-cejas');
    }
  }
  for (const [,, data] of events()) {
    assert.equal(data.location, city);
    assert.equal(data.source, source);
    assert.equal(data.page_language, lang);
    assert.equal(data.page_path, route(city, lang));
    assert(!JSON.stringify(data).includes('wa.me'));
  }
  const count = events().length;
  settings.click();
  choose('denied');
  links.forEach(a => a.click());
  assert.equal(events().length, count);
  assert.equal(window.sessionStorage.values.size, 0);
}

for (const city of ['barcelona', 'granollers']) for (const lang of ['ca', 'en']) {
  check(city, lang, '', 'directo-o-desconocido');
  check(city, lang, 'https://chatgpt.com/', 'chatgpt');
  check(city, lang, 'https://www.google.es/', 'google-organico');
}
console.log('PASS: 4 fichas × 3 procedencias; menú, consentimiento, vistas, WhatsApp y teléfono.');
