'use strict';
// Behavioral contracts for PWA cache scope and deliberate updates.
// Browser APIs are mocked: these tests do not claim real browser rendering/install support.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const swSource = fs.readFileSync(path.join(root, 'src/sw-template.js'), 'utf8');
const uiSource = fs.readFileSync(path.join(root, 'src/pwa.js'), 'utf8');
const settle = async () => { await new Promise(resolve => setImmediate(resolve)); };

function target(extra = {}) {
  return Object.assign({
    events: new Map(),
    addEventListener(type, fn) { if (!this.events.has(type)) this.events.set(type, []); this.events.get(type).push(fn); },
    emit(type, event = {}) { return Promise.all((this.events.get(type) || []).map(fn => fn(event))); }
  }, extra);
}

function workerEnv(options = {}) {
  const scope = options.scope || 'https://example.test/arcana/';
  const origin = new URL(scope).origin;
  const cachePrefix = 'arcana-duel-pwa-' + encodeURIComponent(new URL(scope).pathname) + '-';
  const data = new Map();
  const stats = {fetches: [], requests: [], skipped: 0, claimed: 0, deleted: []};
  const keyFor = request => new URL(typeof request === 'string' ? request : request.url, scope).href;
  const caches = {
    async open(name) {
      if (!data.has(name)) data.set(name, new Map());
      const values = data.get(name);
      return {
        async addAll(requests) {
          const pending = [];
          for (const request of requests) {
            stats.requests.push({url: request.url, cache: request.cache});
            if (options.installFailure && request.url.endsWith(options.installFailure)) throw Error('Network request failed');
            pending.push([keyFor(request), new Response('cached:' + request.url)]);
          }
          for (const [key, value] of pending) values.set(key, value);
        },
        async match(request) { return values.get(keyFor(request))?.clone(); },
        async put(request, response) { values.set(keyFor(request), response.clone()); }
      };
    },
    async keys() { return [...data.keys()]; },
    async delete(name) { stats.deleted.push(name); return data.delete(name); }
  };
  const self = target({
    registration: {scope}, location: {origin},
    clients: {async claim() { stats.claimed++; }},
    async skipWaiting() { stats.skipped++; }
  });
  class RelativeRequest extends Request {
    constructor(input, init) { super(typeof input === 'string' ? new URL(input, scope) : input, init); }
  }
  vm.runInNewContext(swSource.replaceAll('__BUILD_HASH__', 'tested-version'), {
    self, caches, URL, Request: RelativeRequest,
    async fetch(request) {
      const url = keyFor(request); stats.fetches.push(url);
      if (options.offline) throw Error('Offline');
      return new Response('network:' + url);
    }
  });
  return {
    self, caches, data, stats, scope, prefix: cachePrefix, key: cachePrefix + 'tested-version',
    async lifecycle(type) {
      const pending = [];
      await self.emit(type, {waitUntil(promise) { pending.push(promise); }});
      await Promise.all(pending);
    },
    async request(url, opts = {}) {
      const request = {url: new URL(url, scope).href, method: opts.method || 'GET', mode: opts.mode || 'cors'};
      let handled = false, response;
      await self.emit('fetch', {request, respondWith(value) { handled = true; response = value; }});
      return {handled, response: handled ? await response : undefined};
    }
  };
}

function appEnv(options = {}) {
  const ids = new Map(['pwa-status', 'pwa-install', 'pwa-help', 'pwa-update'].map(id => [id, target({id, hidden: id === 'pwa-help' || id === 'pwa-update', textContent: ''})]));
  const stats = {register: [], messages: [], saves: 0, reloads: 0, checks: 0, order: [], prompts: 0, toasts: [], modals: []};
  const worker = () => target({state: 'installed', postMessage(message) { stats.messages.push(JSON.parse(JSON.stringify(message))); stats.order.push('message'); }});
  const registration = target({waiting: options.waiting ? worker() : null, installing: null, async update() { stats.checks++; }});
  const serviceWorker = target({
    controller: options.controller === false ? null : {},
    ready: Promise.resolve(registration),
    async register(url, init) { stats.register.push({url, init: JSON.parse(JSON.stringify(init))}); if (options.registrationFailure) throw Error('Registration failed'); return registration; }
  });
  const window = target({isSecureContext: options.secure !== false, matchMedia: () => ({matches: !!options.standalone})});
  const navigator = {standalone: !!options.iosStandalone};
  if (options.serviceWorker !== false) navigator.serviceWorker = serviceWorker;
  const context = vm.createContext({
    document: {getElementById: id => ids.get(id)}, window, navigator,
    location: {protocol: options.protocol || 'https:', reload() { stats.reloads++; stats.order.push('reload'); }},
    draftDirty: false, draftCache: new Map(), battle: options.battle === undefined ? {phase: 'player'} : options.battle,
    toast(message) { stats.toasts.push(message); },
    modal(title, body, actions) { stats.modals.push({title, body, actions}); },
    saveProfile() { stats.saves++; stats.order.push('save'); return options.saveFailure !== true; }
  });
  vm.runInContext(uiSource, context);
  return {
    context, ids, stats, window, serviceWorker, registration, worker,
    click(id) { return ids.get(id).emit('click'); },
    async ready() { await settle(); },
    async controllerChange() { await serviceWorker.emit('controllerchange'); }
  };
}

test('service worker install caches the complete app and does not activate itself', async () => {
  const x = workerEnv(); await x.lifecycle('install');
  assert.equal(x.stats.requests.length, 6);
  assert.deepEqual(x.stats.requests.map(r => r.url), ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'].map(p => x.scope + p));
  assert.ok(x.stats.requests.every(r => r.cache === 'reload'));
  assert.equal(x.stats.skipped, 0);
  assert.equal(x.stats.claimed, 0);
});

test('incomplete offline install fails instead of activating a partial app', async () => {
  const x = workerEnv({installFailure: 'icon-512.png'});
  await assert.rejects(x.lifecycle('install'), /Network/);
  assert.equal(x.data.get(x.key).size, 0);
  assert.equal(x.stats.skipped, 0); assert.equal(x.stats.claimed, 0);
});

test('activation prunes only previous caches in the same path scope', async () => {
  const x = workerEnv();
  for (const key of [x.key, x.prefix + 'old', 'arcana-duel-pwa-%2Fother%2F-old', 'unrelated-app']) await x.caches.open(key);
  await x.lifecycle('activate');
  assert.deepEqual(x.stats.deleted, [x.prefix + 'old']);
  assert.deepEqual(await x.caches.keys(), [x.key, 'arcana-duel-pwa-%2Fother%2F-old', 'unrelated-app']);
  assert.equal(x.stats.claimed, 1);
});

test('online navigation keeps the active cached app instead of mixing releases', async () => {
  const x = workerEnv(); await x.lifecycle('install');
  const result = await x.request('index.html?from=home', {mode: 'navigate'});
  assert.equal(result.handled, true);
  assert.equal(await result.response.text(), 'cached:' + x.scope + 'index.html');
  assert.deepEqual(x.stats.fetches, []);
});

test('offline navigation and icons work from a GitHub Pages style subpath', async () => {
  const x = workerEnv({scope: 'https://owner.github.io/arcana-duel/', offline: true});
  await x.lifecycle('install');
  const page = await x.request('./', {mode: 'navigate'});
  const icon = await x.request('./icon-192.png');
  assert.equal(await page.response.text(), 'cached:' + x.scope + 'index.html');
  assert.equal(await icon.response.text(), 'cached:' + x.scope + 'icon-192.png');
  assert.equal(x.stats.fetches.length, 0);
});

test('service worker leaves foreign origins, sibling paths, POST and unrelated requests alone', async () => {
  const x = workerEnv();
  for (const [url, opts] of [['https://other.test/arcana/index.html', {mode: 'navigate'}], ['https://example.test/arcana-extra/index.html', {mode: 'navigate'}], ['index.html', {method: 'POST'}], ['analytics.json', {}]]) {
    assert.equal((await x.request(url, opts)).handled, false, url);
  }
  assert.equal(x.stats.fetches.length, 0);
});

test('a missing cached entry falls back to network without using another app cache', async () => {
  const x = workerEnv();
  const other = await x.caches.open('unrelated-app'); await other.put(x.scope + 'index.html', new Response('wrong app'));
  const result = await x.request('index.html', {mode: 'navigate'});
  assert.equal(await result.response.text(), 'network:' + x.scope + 'index.html');
  assert.equal(x.stats.fetches.length, 1);
});

test('only an explicit SKIP_WAITING message requests immediate worker activation', async () => {
  const x = workerEnv(); await x.lifecycle('install');
  await x.self.emit('message', {data: {type: 'OTHER'}}); assert.equal(x.stats.skipped, 0);
  await x.self.emit('message', {data: {type: 'SKIP_WAITING'}}); assert.equal(x.stats.skipped, 1);
});

test('PWA explains unsupported or file contexts without trying to register', async () => {
  for (const opts of [{secure: false}, {serviceWorker: false}, {protocol: 'file:'}]) {
    const x = appEnv(opts); await x.ready();
    assert.equal(x.stats.register.length, 0);
    assert.match(x.ids.get('pwa-status').textContent, /HTTPS/);
  }
});

test('standalone installs hide the install invitation on iOS and other platforms', async () => {
  for (const opts of [{standalone: true}, {iosStandalone: true}]) {
    const x = appEnv(opts); await x.ready();
    assert.equal(x.ids.get('pwa-install').hidden, true);
    assert.equal(x.ids.get('pwa-help').hidden, true);
  }
});

test('install prompt waits for an explicit button click', async () => {
  const x = appEnv(); await x.ready();
  let prevented = false, prompts = 0;
  await x.window.emit('beforeinstallprompt', {preventDefault() { prevented = true; }, async prompt() { prompts++; }, userChoice: Promise.resolve({outcome: 'accepted'})});
  assert.equal(prevented, true); assert.equal(prompts, 0);
  await x.click('pwa-install'); assert.equal(prompts, 1); assert.equal(x.stats.reloads, 0);
});

test('without a native install prompt the button opens platform instructions', async () => {
  const x = appEnv(); await x.ready();
  await x.click('pwa-install'); assert.equal(x.ids.get('pwa-help').hidden, false);
  await x.click('pwa-install'); assert.equal(x.ids.get('pwa-help').hidden, true);
});

test('registration uses uncached worker updates and reports offline readiness', async () => {
  const x = appEnv(); await x.ready();
  assert.deepEqual(x.stats.register, [{url: './sw.js', init: {updateViaCache: 'none'}}]);
  assert.match(x.ids.get('pwa-status').textContent, /準備完了/);
  await x.window.emit('online'); assert.equal(x.stats.checks, 1);
});

test('registration failures are visible and do not reload the game', async () => {
  const x = appEnv({registrationFailure: true}); await x.ready();
  assert.match(x.ids.get('pwa-status').textContent, /できません/);
  assert.equal(x.stats.reloads, 0);
});

test('a waiting update is announced without interrupting an active battle', async () => {
  const x = appEnv({waiting: true}); await x.ready();
  assert.equal(x.ids.get('pwa-update').hidden, false);
  assert.match(x.ids.get('pwa-status').textContent, /好きなタイミング/);
  await x.controllerChange();
  assert.equal(x.stats.messages.length, 0); assert.equal(x.stats.reloads, 0); assert.equal(x.stats.saves, 0);
});

test('a newly installed update becomes available through its statechange', async () => {
  const x = appEnv(); await x.ready();
  assert.equal(x.ids.get('pwa-update').hidden, true);
  const installing = x.worker(); installing.state = 'installing'; x.registration.installing = installing;
  await x.registration.emit('updatefound');
  installing.state = 'installed'; x.registration.waiting = installing;
  await installing.emit('statechange');
  assert.equal(x.ids.get('pwa-update').hidden, false); assert.equal(x.stats.reloads, 0);
});

test('updating during a battle requires confirmation and saves before activation', async () => {
  const x = appEnv({waiting: true}); await x.ready();
  await x.click('pwa-update');
  assert.equal(x.stats.modals.length, 1); assert.match(x.stats.modals[0].body, /進行中の対戦は終了/);
  assert.equal(x.stats.saves, 0); assert.equal(x.stats.messages.length, 0);
  const accept = x.stats.modals[0].actions.find(a => a.primary); accept.run();
  assert.deepEqual(x.stats.order, ['save','message']);
  assert.deepEqual(x.stats.messages, [{type: 'SKIP_WAITING'}]);
  await x.controllerChange(); await x.controllerChange();
  assert.equal(x.stats.reloads, 1); assert.deepEqual(x.stats.order, ['save','message','reload']);
});

test('cancelling the update leaves the battle and profile untouched', async () => {
  const x = appEnv({waiting: true}); await x.ready();
  await x.click('pwa-update');
  const cancel = x.stats.modals[0].actions.find(a => !a.primary); cancel.run?.();
  await x.controllerChange();
  assert.equal(x.stats.messages.length, 0); assert.equal(x.stats.saves, 0); assert.equal(x.stats.reloads, 0);
  assert.equal(x.context.battle.phase, 'player');
});

test('unfinished deck work blocks updates in either active or cached slots', async () => {
  for (const cached of [false, true]) {
    const x = appEnv({waiting: true}); await x.ready();
    if (cached) x.context.draftCache.set('other', {dirty: true}); else x.context.draftDirty = true;
    await x.click('pwa-update');
    assert.match(x.stats.toasts[0], /編集中/);
    assert.equal(x.stats.modals.length, 0); assert.equal(x.stats.messages.length, 0); assert.equal(x.stats.saves, 0);
  }
});

test('failed save blocks activation and never arms an automatic reload', async () => {
  const x = appEnv({waiting: true, battle: null, saveFailure: true}); await x.ready();
  await x.click('pwa-update'); await x.controllerChange();
  assert.match(x.stats.toasts[0], /保存できません/);
  assert.equal(x.stats.messages.length, 0); assert.equal(x.stats.reloads, 0);
});

test('finished battles update directly after the save succeeds', async () => {
  const x = appEnv({waiting: true, battle: {phase: 'done'}}); await x.ready();
  await x.click('pwa-update');
  assert.equal(x.stats.modals.length, 0); assert.equal(x.stats.saves, 1); assert.equal(x.stats.messages.length, 1);
});

test('another tab activating the waiting worker cannot crash an open update confirmation', async () => {
  const x = appEnv({waiting: true}); await x.ready();
  await x.click('pwa-update');
  const accept = x.stats.modals[0].actions.find(a => a.primary);
  x.registration.waiting = null;
  await x.controllerChange();
  assert.equal(x.stats.reloads, 0);
  assert.doesNotThrow(() => accept.run());
  assert.match(x.stats.toasts.at(-1), /更新状況が変わりました/);
  assert.equal(x.ids.get("pwa-update").hidden, true);
  assert.equal(x.stats.saves, 0);
  assert.equal(x.stats.messages.length, 0);
  assert.equal(x.stats.reloads, 0);
});


test('live JSON feed bypasses the app cache even when its URL is navigated to',async()=>{
 const x=workerEnv();await x.lifecycle('install');
 assert.equal((await x.request('./live/updates.json')).handled,false);
 assert.equal((await x.request('./live/updates.json',{mode:'navigate'})).handled,false);
});
