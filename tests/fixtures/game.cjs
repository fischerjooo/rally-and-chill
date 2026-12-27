'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Compile once per test file. Give every simulated driver fresh script globals,
// camera state, controls and saved data. No edits to the production scripts.
const source = path.join(__dirname, '../../dist');
const read = file => fs.readFileSync(path.join(source, file), 'utf8');
const scripts = [...read('index.html').matchAll(/<script\b[^>]*\bsrc="([^"?]+)(?:\?[^"]*)?"/g)]
  .map(match => match[1])
  .filter(file => file !== 'pwa.js')
  .map(file => new vm.Script(read(file), {filename: file}));
const start = Date.UTC(2026, 0, 1);
const saveKey = 'watchorama.roadbook.v1';

function target(fields = {}) {
  const handlers = new Map();
  return Object.assign(fields, {
    addEventListener(name, fn) {
      if (!handlers.has(name)) handlers.set(name, []);
      handlers.get(name).push(fn);
    },
    emit(name, props = {}) {
      const event = {target: this, preventDefault() {}, stopPropagation() {}, ...props};
      for (const fn of handlers.get(name) || []) fn(event);
    }
  });
}

function element(doc) {
  return target({
    style: {}, children: [],
    replaceChildren() { this.children.length = 0; },
    appendChild(child) { this.children.push(child); },
    focus() {
      if (doc.activeElement === this) return;
      doc.activeElement?.blur();
      doc.activeElement = this;
      this.emit('focus');
    },
    blur() {
      if (doc.activeElement !== this) return;
      doc.activeElement = null;
      this.emit('blur');
    },
    click() { this.emit('click'); },
    removeAttribute(key) { delete this[key]; },
    setAttribute(key, value) { this[key] = value; },
    getContext() { return {drawImage() {}, fillRect() {}}; },
    toDataURL() { return 'data:image/jpeg;base64,ZmFrZQ=='; }
  });
}

function game(options = {}) {
  const {width = 390, height = 844, data, denied, reducedMotion} = options;
  let now = options.now ?? start;
  const store = options.store ?? new Map();
  if (data || (options.unlocked && !store.has(saveKey))) {
    store.set(saveKey, JSON.stringify({format: 2, full:options.unlocked || undefined, ...data}));
  }
  const elements = {};
  const document = target({
    hidden: false,
    createElement() { return element(document); },
    getElementById(id) { return elements[id] ??= element(document); }
  });
  const window = target({
    console, document, innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    localStorage: {
      getItem(key) {
        if (denied) throw Error('Storage disabled');
        return store.get(key) ?? null;
      },
      setItem(key, value) {
        if (denied) throw Error('Storage disabled');
        store.set(key, value);
      }
    },
    Date: {now: () => now}, performance: {now: () => now - start},
    matchMedia: query => ({matches: !!reducedMotion && query.includes('reduced-motion')}),
    // Keep asset loading parked. Playwright covers rendering and browser startup.
    Image: class { decode() { return new Promise(() => {}); } }
  });
  window.window = window;
  vm.createContext(window);
  for (const script of scripts) script.runInContext(window);
  const api = vm.runInContext(`
    Trip.restore(); resize(); setupOrbit();
    ({
      drive, Trip, Service, Pit, Radio, Rally, RallyUI, Special, GamepadInput, look, film, steer, advance, tourShot,
      setPause, nextCamera, zoomCamera, buildCelica, switchMenu, placeButtons,
      scale: k, camera: () => lastView = lens(0, performance.now(), true)
    })
  `, window);
  api.Service.state.sound = false;

  function wait(seconds) { now += seconds * 1000; }
  function play(seconds, hz = 20) {
    const frames = Math.round(seconds * hz);
    for (let i = 0; i < frames; i++) {
      wait(1 / hz);
      if (document.hidden || api.drive.pause) continue;
      api.advance(1 / hz);
      api.Trip.photograph();
    }
  }
  function button(label) {
    // The road control now speaks the exact current goal.
    if(label==='Jobs and earnings')label='Journey • '+api.Trip.career.hud().label;
    const control = elements.controls.children.find(b => b['aria-label'] === label);
    assert.ok(control, 'Missing button: ' + label);
    return control;
  }
  function hide(hidden) {
    document.hidden = hidden;
    document.emit('visibilitychange');
  }
  return {
    ...api, window, view: elements.view, play, wait, button, hide,
    saved: () => JSON.parse(store.get(saveKey)),
    reload: (seconds = 0) => game({...options, data: undefined, store, now: now + seconds * 1000})
  };
}

function near(value, expected, tolerance = 1e-6) {
  assert.ok(Math.abs(value - expected) < tolerance, value + ' != ' + expected);
}

module.exports = {game, near, start, saveKey};
