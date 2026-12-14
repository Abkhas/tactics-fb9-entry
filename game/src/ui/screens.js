// Everything outside a battle: the title, the company roster, the victory ledger, the
// defeat panel, the catalog of the canal's ten tables and the medals. One class switches
// the screens and fills each one; main.js hands it the run and the callbacks.

import { CLASSES } from '../data/classes.js';
import { FOES, BOSSES } from '../data/foes.js';
import { RELICS } from '../data/relics.js';
import { RUNES } from '../data/runes.js';
import { EDICTS } from '../data/edicts.js';
import { TERRAINS } from '../data/terrains.js';
import { MAPS } from '../data/maps.js';
import { MEDALS } from '../data/medals.js';

const $ = (id) => document.getElementById(id);

const SCREENS = ['title', 'select', 'battle', 'victory', 'gameover', 'catalog', 'medals'];

export class Screens {
  constructor(handlers) {
    this.h = handlers;
    this.current = 'title';
    this.medals = [];
    this.catalogPage = 0;
    this.selectFocused = 0;
    this.menuIndex = 0;
    this.menuItems = [];
    this.pages = [
      { title: 'Classes', rows: CLASSES.map((c) => [c.name, `${c.hp} HP · ${c.atk} ATK · ${c.armor} ARM · ${c.spd} SPD · ${c.mv} MV · ${c.rng} RNG`, c.blurb ?? c.title]) },
      { title: 'Skills', rows: CLASSES.flatMap((c) => c.skills.map((s) => [s.name, `${c.name} · ${s.ap} AP · ${s.shape} ${s.range}`, s.text ?? ''])) },
      { title: 'Foes', rows: FOES.map((f) => [f.name, `tier ${f.tier} · ${f.hp} HP · ${f.atk} ATK`, f.skills.map((s) => s.name).join(', ')]) },
      { title: 'Bosses', rows: BOSSES.map((b) => [b.name, `gate ${b.gate} · ${b.hp} HP · ${b.atk} ATK`, b.skills.map((s) => s.name).join(', ')]) },
      { title: 'Relics', rows: RELICS.map((r) => [r.name, '', r.text]) },
      { title: 'Runes', rows: RUNES.map((r) => [r.name, r.kind, r.text]) },
      { title: 'Terrains', rows: TERRAINS.map((t) => [t.name, `move ${t.move}${t.block ? ' · blocks' : ''}${t.cover ? ` · cover ${t.cover}` : ''}`, t.shape]) },
      { title: 'Edicts', rows: EDICTS.map((e) => [e.name, '', e.text]) },
      { title: 'Maps', rows: MAPS.map((m, i) => [`${i + 1}. ${m.name}`, m.boss ? `boss: ${m.boss}` : `${m.foes?.length ?? 0} foes`, (m.edicts ?? []).join(', ') || 'no edicts']) },
      { title: 'Medals', rows: MEDALS.map((m) => [m.name, '', m.text]) },
    ];
  }

  show(name) {
    this.current = name;
    for (const s of SCREENS) {
      $('screen-' + s)?.classList.toggle('hidden', s !== name);
    }
  }

  // ---- title ----
  renderTitle(meta, hasSave) {
    this.medals = meta.medals;
    const items = [];
    items.push({ id: 'new', label: 'New Company', note: 'choose three of the fourteen classes' });
    if (hasSave) items.push({ id: 'continue', label: 'Continue Run', note: 'pick up the saved canal' });
    items.push({ id: 'catalog', label: 'Catalog', note: 'classes, foes, relics, runes, terrains, edicts' });
    items.push({ id: 'medals', label: 'Medals', note: `${meta.medals.length} of ${MEDALS.length} earned` });
    this.menuItems = items;
    this.menuIndex = Math.min(this.menuIndex, items.length - 1);
    const menu = $('title-menu');
    if (!menu) return;
    menu.innerHTML = items.map((it, i) => `
      <button class="menu-item${i === this.menuIndex ? ' sel' : ''}" data-id="${it.id}">
        <span class="mi-label">${it.label}</span><span class="mi-note">${it.note}</span>
      </button>`).join('');
    menu.querySelectorAll('[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => this.chooseMenu(btn.dataset.id));
      btn.addEventListener('mouseenter', () => { this.menuIndex = items.findIndex((x) => x.id === btn.dataset.id); this.renderTitle(meta, hasSave); });
    });
    const hint = $('title-hint');
    if (hint) hint.textContent = `Up / Down choose · Enter confirm · ${meta.wins} gates cleared`;
  }

  chooseMenu(id) {
    if (id === 'new') this.h.onNewRun();
    if (id === 'continue') this.h.onContinue();
    if (id === 'catalog') { this.catalogPage = 0; this.renderCatalog(); this.show('catalog'); }
    if (id === 'medals') { this.renderMedals(this.medals); this.show('medals'); }
  }

  menuMove(delta) {
    if (this.menuItems.length === 0) return;
    this.menuIndex = (this.menuIndex + delta + this.menuItems.length) % this.menuItems.length;
  }

  // ---- company select ----
  // Focus lands on the first class not already in the company, so Enter keeps adding
  // instead of toggling the same pick off and on.
  pickFocus(run, focused) {
    if (run.company.includes(CLASSES[focused].id)) {
      const free = CLASSES.findIndex((c) => !run.company.includes(c.id));
      if (free >= 0) return free;
    }
    return focused;
  }

  renderSelect(run, focused) {
    this.selectFocused = focused;
    const body = $('select-body');
    const clock = $('select-clock');
    if (clock) clock.textContent = `${run.company.length} of 3 chosen`;
    if (!body) return;
    const focus = CLASSES[focused];
    body.innerHTML = `
      <div class="select-grid">
        ${CLASSES.map((c, i) => `
          <button class="class-card${i === focused ? ' focus' : ''}${run.company.includes(c.id) ? ' picked' : ''}" data-i="${i}">
            <span class="cc-dot" style="background:${c.color}"></span>
            <span class="cc-name">${c.name}</span>
            <span class="cc-role">${c.role ?? c.title}</span>
            <span class="cc-stats">${c.hp} HP · ${c.atk} ATK · ${c.armor} ARM · ${c.spd} SPD</span>
          </button>`).join('')}
      </div>
      <div class="select-detail">
        <h3>${focus.name} <small>${focus.title}</small></h3>
        <p>${focus.blurb ?? ''}</p>
        <ul class="skill-list">
          ${focus.skills.map((s) => `<li><b>${s.name}</b> <span class="pp">${s.ap} AP</span> <span class="muted">${s.shape} · rng ${s.range}${s.dmg ? ` · ${s.dmg}%` : ''}${s.own ? ` · ${s.own}` : ''}</span><br><span class="muted">${s.text ?? ''}</span></li>`).join('')}
        </ul>
        <p class="hint">Enter to ${run.company.includes(focus.id) ? 'remove from' : 'add to'} the company · ${run.company.length}/3</p>
      </div>`;
    body.querySelectorAll('[data-i]').forEach((el) => {
      el.addEventListener('click', () => this.h.onSelectFocus(Number(el.dataset.i)));
      el.addEventListener('dblclick', () => this.h.onSelectToggle(Number(el.dataset.i)));
    });
    const footer = $('select-footer');
    if (footer) {
      footer.innerHTML = `<span class="hint">Up / Down choose · Enter add or remove · Space begin · Esc back</span>
        <button id="begin-run" class="primary" ${run.company.length === 3 ? '' : 'disabled'}>Begin the canal</button>`;
      $('begin-run')?.addEventListener('click', () => this.h.onBegin());
    }
  }

  // ---- victory ----
  renderVictory(battle, run, picks, medals, won) {
    const body = $('victory-body');
    if (!body) return;
    const orderRows = battle.ledger.filter((e) => e.kind === 'order');
    const killRows = battle.ledger.filter((e) => e.kind === 'kill');
    const apTotal = orderRows.reduce((s, e) => s + (e.ap ?? 0), 0);
    const tokenOut = orderRows.reduce((s, e) => s + (e.tokens ?? 0), 0);
    const tokenIn = killRows.reduce((s, e) => s + (e.tokens ?? 0), 0);
    const medalList = MEDALS.filter((m) => medals.includes(m.id));
    const nextMap = MAPS[Math.min(run.mapIndex, MAPS.length - 1)];
    body.innerHTML = `
      <h2 class="v-title">${won ? 'The gate is cleared' : 'The canal is closed'}</h2>
      <p class="v-sub">${battle.map.name} · round ${battle.round} · ${battle.kills} foes down</p>
      <div class="v-grid">
        <section class="v-ledger">
          <h3>The ledger</h3>
          <table>
            <thead><tr><th>Entry</th><th>AP</th><th>Tokens</th></tr></thead>
            <tbody>
              ${orderRows.slice(0, 12).map((e) => `<tr><td>${e.label}</td><td>${e.ap}</td><td>${e.tokens || ''}</td></tr>`).join('')}
              ${orderRows.length > 12 ? `<tr class="more"><td>… ${orderRows.length - 12} more orders</td><td></td><td></td></tr>` : ''}
              ${killRows.map((e) => `<tr class="kill"><td>${e.label}</td><td></td><td>+${e.tokens}</td></tr>`).join('')}
            </tbody>
            <tfoot>
              <tr><td>Orders total</td><td>${apTotal} AP spent</td><td>${tokenOut} tokens out</td></tr>
              <tr><td>Kills total</td><td></td><td>+${tokenIn} tokens in</td></tr>
              <tr><td>Tokens left</td><td></td><td>${battle.tokens}</td></tr>
            </tfoot>
          </table>
          <p class="muted small">Every AP and token above is one row of the same ledger the battle kept: the totals are the sum of the rows.</p>
        </section>
        <section class="v-side">
          ${won ? `<h3>Rewards</h3>
          <ul class="reward-list">
            ${picks.map((p) => `<li><span class="rw ${p.kind}">${p.kind}</span> ${nameOf(p)}</li>`).join('') || '<li class="muted">The canal gives nothing more.</li>'}
          </ul>` : `<h3>What remains</h3><p class="muted">The company is spent. The run ends here at map ${run.mapIndex + 1}.</p>`}
          <h3>Medals</h3>
          <ul class="medal-list">
            ${medalList.length ? medalList.map((m) => `<li class="earned"><b>◆ ${m.name}</b> ${m.text}</li>`).join('') : '<li class="muted">None this battle.</li>'}
          </ul>
          <h3>${won ? 'Next' : 'Again'}</h3>
          <p>${won ? `${nextMap.name}${nextMap.boss ? ` · boss ${nextMap.boss}` : ''}` : 'Try the map again with the same company?'}</p>
          <div class="v-actions">
            ${won ? `<button id="next-map" class="primary">Enter ${nextMap.name}</button>` : `<button id="retry" class="primary">Try again</button>`}
            <button id="to-title">Title</button>
          </div>
        </section>
      </div>`;
    $('next-map')?.addEventListener('click', () => this.h.onNextMap());
    $('retry')?.addEventListener('click', () => this.h.onRetry());
    $('to-title')?.addEventListener('click', () => this.h.onTitle());
  }

  renderGameover(battle, run) {
    const body = $('gameover-body');
    if (!body) return;
    body.innerHTML = `
      <h2 class="v-title">The canal keeps its own</h2>
      <p class="v-sub">${battle.map.name} · round ${battle.round}</p>
      <p>The company fell. ${battle.kills} foes went down first.</p>
      <div class="v-actions">
        <button id="retry" class="primary">Try again</button>
        <button id="new-run">New company</button>
        <button id="to-title">Title</button>
      </div>`;
    $('retry')?.addEventListener('click', () => this.h.onRetry());
    $('new-run')?.addEventListener('click', () => this.h.onNewRun());
    $('to-title')?.addEventListener('click', () => this.h.onTitle());
  }

  // ---- catalog ----
  renderCatalog() {
    const page = this.pages[this.catalogPage];
    const title = $('catalog-title');
    const count = $('catalog-count');
    const body = $('catalog-body');
    if (title) title.textContent = page.title;
    if (count) count.textContent = `${this.catalogPage + 1} / ${this.pages.length} · ${page.rows.length} entries`;
    if (!body) return;
    body.innerHTML = `<ul class="cat-list">${page.rows.map(([name, meta, text]) => `
      <li><span class="cat-name">${name}</span>${meta ? `<span class="cat-meta">${meta}</span>` : ''}<span class="cat-text">${text}</span></li>`).join('')}</ul>`;
  }

  catalogMove(delta) {
    this.catalogPage = (this.catalogPage + delta + this.pages.length) % this.pages.length;
    this.renderCatalog();
  }

  // ---- medals ----
  renderMedals(earned = []) {
    const body = $('medal-body');
    const count = $('medal-count');
    if (count) count.textContent = `${earned.length} / ${MEDALS.length}`;
    if (!body) return;
    body.innerHTML = `<ul class="medal-grid">${MEDALS.map((m) => {
      const has = earned.includes(m.id);
      return `<li class="${has ? 'has' : ''}"><span class="medal-mark">${has ? '◆' : '◇'}</span><b>${m.name}</b><span>${m.text}</span></li>`;
    }).join('')}</ul>`;
  }
}

function nameOf(pick) {
  const pool = pick.kind === 'relic' ? RELICS : pick.kind === 'rune' ? RUNES : CLASSES;
  const found = pool.find((x) => x.id === pick.id);
  return found ? found.name : pick.id;
}
