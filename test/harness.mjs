// A tiny browser stand-in for running game.js under Node without any
// dependencies. It fakes only the DOM, canvas, storage and timing APIs that
// the game uses, so the tests can start games, press keys and advance frames.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// A canvas 2D context where every method is a no-op. Methods that return
// objects (gradients, text metrics, image data) return harmless stand-ins.
function makeContext() {
  const gradient = { addColorStop() {} };
  const target = {
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    createPattern: () => ({}),
    measureText: (text) => ({ width: String(text).length * 6 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    isPointInPath: () => false,
  };
  return new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      return () => {};
    },
    set(obj, prop, value) {
      obj[prop] = value;
      return true;
    },
  });
}

class FakeClassList {
  constructor() { this.set = new Set(); }
  add(...names) { names.forEach(n => this.set.add(n)); }
  remove(...names) { names.forEach(n => this.set.delete(n)); }
  contains(name) { return this.set.has(name); }
  toggle(name, force) {
    const on = force === undefined ? !this.set.has(name) : Boolean(force);
    if (on) this.set.add(name); else this.set.delete(name);
    return on;
  }
}

class FakeElement {
  constructor(doc, id, tag = 'div') {
    this.doc = doc;
    this.id = id;
    this.tagName = tag.toUpperCase();
    this.classList = new FakeClassList();
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.textContent = '';
    this._innerHTML = '';
    this.selectorCache = new Map();
    this.clientWidth = 400;
    this.clientHeight = 400;
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(value) {
    this._innerHTML = value;
    if (value === '') this.children = [];
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) {
    this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn);
  }
  dispatch(type, extra = {}) {
    const event = {
      type, target: this, defaultPrevented: false, propagationStopped: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.propagationStopped = true; },
      touches: [{ clientX: 0, clientY: 0 }], changedTouches: [{ clientX: 0, clientY: 0 }],
      ...extra,
    };
    for (const fn of this.listeners[type] || []) fn(event);
    // Clicks bubble to the overlay, as they do in the page.
    if (!event.propagationStopped && this.parent) this.parent.dispatch(type, extra);
    return event;
  }
  appendChild(child) { this.children.push(child); child.parent = this; return child; }
  focus() { this.doc.activeElement = this; }
  blur() { if (this.doc.activeElement === this) this.doc.activeElement = null; }
  querySelector(selector) {
    if (!this.selectorCache.has(selector)) this.selectorCache.set(selector, new FakeElement(this.doc, selector));
    return this.selectorCache.get(selector);
  }
  querySelectorAll(selector) {
    const cls = selector.replace(/^\./, '');
    return this.children.filter(c => c.classList.contains(cls) || c.className === cls);
  }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
}

// Builds a fresh fake page and runs game.js in it. Returns helpers to drive it.
export function loadGame({ storage = {}, now = new Date('2026-12-20T12:00:00'), media = {}, history = false } = {}) {
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  const source = readFileSync(path.join(root, 'game.js'), 'utf8');

  const store = new Map(Object.entries(storage));
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };

  const doc = {
    activeElement: null,
    hidden: false,
    elements: new Map(),
    listeners: {},
    getElementById(id) {
      if (!this.elements.has(id)) {
        const el = new FakeElement(this, id, id === 'game-canvas' ? 'canvas' : 'div');
        if (id === 'game-canvas') {
          const ctx = makeContext();
          el.getContext = () => ctx;
        }
        this.elements.set(id, el);
      }
      return this.elements.get(id);
    },
    createElement(tag) { return new FakeElement(this, null, tag); },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
    querySelectorAll(selector) {
      if (selector === '.mode-button') return modeButtons;
      return [];
    },
  };

  // The mode buttons are read from index.html so that the tests follow the page.
  const overlay = doc.getElementById('overlay');
  const modeSelect = doc.getElementById('mode-select');
  modeSelect.parent = overlay;
  const modeButtons = [...html.matchAll(/class="mode-button"[^>]*data-mode="([a-z]+)"/g)].map(m => {
    const btn = new FakeElement(doc, null, 'button');
    btn.classList.add('mode-button');
    btn.dataset.mode = m[1];
    btn.parent = modeSelect;
    return btn;
  });

  const windowListeners = {};
  let frameCallback = null;
  let clock = 0;

  // Date is pinned to `now` so that daily seeds are predictable in tests.
  const RealDate = Date;
  class FixedDate extends RealDate {
    constructor(...args) { if (args.length) super(...args); else super(now.getTime()); }
    static now() { return now.getTime(); }
  }

  const context = {
    console,
    Math,
    JSON,
    Date: FixedDate,
    Array, Object, Set, Map, String, Number, Boolean, Uint8ClampedArray, Float32Array, Promise,
    parseInt, parseFloat, isNaN, Infinity, NaN,
    document: doc,
    localStorage,
    performance: { now: () => clock },
    requestAnimationFrame: (fn) => { frameCallback = fn; return 1; },
    devicePixelRatio: 1,
    // Media queries match only when a test lists them in `media`.
    matchMedia: (query) => ({ matches: Boolean(media[query]), addEventListener() {} }),
    addEventListener: (type, fn) => { (windowListeners[type] ||= []).push(fn); },
    // Asks game.js to install its test hook.
    __SNAKE_TEST__: true,
  };
  // A stand-in for the browser history, for tests that pass `history: true`.
  // back() drops the newest entry and tells the game with a popstate event.
  const entries = [null];
  if (history) {
    context.history = {
      get state() { return entries[entries.length - 1]; },
      get length() { return entries.length; },
      pushState(state) { entries.push(state); },
      back() {
        if (entries.length < 2) return;
        entries.pop();
        for (const fn of windowListeners.popstate || []) fn({ state: entries[entries.length - 1] });
      },
    };
  }
  context.window = context;
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'game.js' });

  return {
    doc,
    store,
    modeButtons,
    // The entries of the fake history, oldest first.
    historyEntries: entries,
    // Presses the browser or Android back button.
    back() { context.history.back(); },
    el: (id) => doc.getElementById(id),
    // Exposes the game state through the test hook that game.js installs.
    get api() { return context.__snakeTestApi; },
    key(key) {
      const event = { key, preventDefault() {} };
      for (const fn of doc.listeners.keydown || []) fn(event);
    },
    // Advances the game by `ms` milliseconds in frames of `step` milliseconds.
    advance(ms, step = 16) {
      for (let t = 0; t < ms; t += step) {
        clock += step;
        const fn = frameCallback;
        if (fn) fn(clock);
      }
    },
  };
}
