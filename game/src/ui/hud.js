// The battle HUD: the turn strip, the clock (AP and tokens), the selected unit's card, the
// orders panel with each skill's price and its HIT / DMG / KILL breakdown, the boss
// telegraph, the log and the footer. It reads the battle and writes DOM; clicks call back
// into the game through the handlers it is given.

import { priceParts, previewOrder, priceOf } from '../battle/rules.js';
import { STATUSES } from '../battle/rules.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor(battle, handlers, opts = {}) {
    this.battle = battle;
    this.h = handlers;
    this.shortOrders = opts.shortOrders ?? 0;
    this.selectedSkill = 0;
    this.target = null;
    this.el = {
      round: $('hud-round'),
      tokens: $('hud-tokens'),
      ap: $('hud-ap'),
      turnStrip: $('turn-strip'),
      card: $('unit-card'),
      orders: $('orders'),
      preview: $('preview'),
      telegraph: $('telegraph-banner'),
      log: $('battle-log'),
      footer: $('hud-footer'),
      clock: $('clock-dial'),
    };
    this.el.orders?.addEventListener('click', (ev) => {
      const row = ev.target.closest('[data-skill]');
      if (!row) return;
      this.selectedSkill = Number(row.dataset.skill);
      this.target = null;
      this.render();
      this.h.onSkill?.(this.selectedSkill);
    });
  }

  unit() { return this.battle.current; }

  render() {
    const b = this.battle;
    const u = this.unit();
    if (this.el.round) this.el.round.textContent = `Round ${b.round}`;
    if (this.el.tokens) this.el.tokens.textContent = String(b.tokens);
    if (this.el.ap) this.el.ap.textContent = u ? `${u.ap}/${u.apMax}` : '-';
    if (this.el.clock) this.el.clock.style.setProperty('--turns', String((b.round % 8) / 8));
    this.renderStrip();
    this.renderCard(u);
    this.renderOrders(u);
    this.renderPreview(u);
    this.renderTelegraph();
    this.renderLog();
    this.renderFooter();
  }

  renderStrip() {
    if (!this.el.turnStrip) return;
    const b = this.battle;
    const next = b.clock.peek(6);
    this.el.turnStrip.innerHTML = next.map((n, i) => {
      const cls = n.side === 'ally' ? 'ally' : n.kind === 'boss' ? 'boss' : 'foe';
      return `<span class="chip ${cls}${i === 0 ? ' now' : ''}" title="${n.name}">${n.name.split(' ').map((w) => w[0]).join('')}</span>`;
    }).join('');
  }

  renderCard(u) {
    if (!this.el.card) return;
    if (!u) { this.el.card.innerHTML = ''; return; }
    const statuses = Object.keys(u.statuses).map((k) => `<span class="status" style="--c:${STATUSES[k]?.color}" title="${STATUSES[k]?.text}">${STATUSES[k]?.name ?? k}</span>`).join('');
    const ratio = Math.round((u.hp / u.maxHp) * 100);
    this.el.card.innerHTML = `
      <div class="card-head">
        <span class="card-dot" style="background:${u.color}"></span>
        <strong>${u.name}</strong>
        <span class="card-side ${u.side}">${u.kind === 'boss' ? 'boss' : u.side === 'ally' ? 'company' : u.title}</span>
      </div>
      <div class="hpbar"><span style="width:${ratio}%"></span><em>${u.hp} / ${u.maxHp}</em></div>
      <div class="stats">ATK ${u.atk} · ARM ${u.armor} · SPD ${u.spd} · MV ${u.mv} · RNG ${u.rng}</div>
      <div class="statuses">${statuses}</div>`;
  }

  renderOrders(u) {
    if (!this.el.orders) return;
    const b = this.battle;
    if (!u || u.side !== 'ally') {
      this.el.orders.innerHTML = `<p class="muted">${u && u.side === 'foe' ? `${u.name} is taking its turn…` : 'No order to give.'}</p>`;
      return;
    }
    const shown = this.shortOrders > 0 ? u.skills.slice(0, this.shortOrders) : u.skills;
    this.el.orders.innerHTML = shown.map((s, i) => {
      const price = priceParts(u, s, b.mods);
      const can = b.canUse(u, s);
      const sel = i === this.selectedSkill ? ' sel' : '';
      const parts = price.parts.map((p) => `<span class="pp">${p.label} ${p.value > 0 ? '+' : ''}${p.value}</span>`).join(' ');
      const plain = price.parts.map((p) => `${p.label} ${p.value > 0 ? '+' : ''}${p.value}`).join(', ');
      return `<button class="order${sel}${can.ok ? '' : ' off'}" data-skill="${i}" ${can.ok ? '' : 'aria-disabled="true"'}>
        <span class="order-top"><b>${s.name}</b><span class="price" title="${plain}">${price.total} AP</span></span>
        <span class="order-meta">${s.shape} · rng ${s.range} · ${s.dmg ? `${s.dmg}% dmg` : s.own ?? ''}${s.status ? ` · ${s.status}` : ''}${s.push ? ` · push ${s.push}` : ''}${s.telegraph ? ' · telegraph' : ''}</span>
        <span class="order-parts">${parts}</span>
      </button>`;
    }).join('') + `<button class="order end" data-end="1">End turn (keeps ${u.ap} AP)</button>`;
    this.el.orders.querySelector('[data-end]')?.addEventListener('click', () => this.h.onEndTurn?.());
  }

  renderPreview(u) {
    if (!this.el.preview) return;
    const b = this.battle;
    if (!u || !this.target) { this.el.preview.innerHTML = `<p class="muted">Pick a skill, then a target on the canal.</p>`; return; }
    const target = b.unitAt(this.target[0], this.target[1]);
    const skill = u.skills[this.selectedSkill];
    if (!skill) return;
    if (skill.own) {
      this.el.preview.innerHTML = `<div class="pv-head">${skill.name} → ${target ? target.name : 'cell'} <span class="tag own">${skill.own.toUpperCase()}</span></div>
        <p class="muted">An order on yourself or your company.</p>`;
      return;
    }
    if (!target) { this.el.preview.innerHTML = `<p class="muted">No unit on that cell.</p>`; return; }
    const pv = previewOrder(u, target, skill, b.mods);
    const lines = pv.lines.map((l) => `<li><span>${l.label}</span><b>${l.value > 0 ? '+' : ''}${l.value}</b></li>`).join('');
    this.el.preview.innerHTML = `
      <div class="pv-head">${skill.name} → ${target.name}</div>
      <div class="pv-big">
        <span class="hit">HIT <b>${pv.hit}%</b></span>
        <span class="dmg">DMG <b>${pv.dmg}</b></span>
        <span class="kill ${pv.kill ? 'yes' : 'no'}">KILL <b>${pv.kill ? 'YES' : 'no'}</b></span>
      </div>
      <ul class="pv-lines">${lines}</ul>
      <div class="pv-foot">target HP ${pv.hp} · armor ${pv.armor} · cover ${pv.cover}</div>`;
  }

  renderTelegraph() {
    if (!this.el.telegraph) return;
    const b = this.battle;
    const boss = b.units.find((x) => x.telegraph && !x.fallen);
    if (!boss) { this.el.telegraph.classList.remove('on'); this.el.telegraph.innerHTML = ''; return; }
    this.el.telegraph.classList.add('on');
    const n = boss.telegraph.cells.length;
    this.el.telegraph.innerHTML = `<b>TELEGRAPH</b> ${boss.name} winds up ${boss.telegraph.skill.name}: ${n} ${n === 1 ? 'cell' : 'cells'} marked for round ${boss.telegraph.round}.`;
  }

  renderLog() {
    if (!this.el.log) return;
    const b = this.battle;
    const last = b.log.slice(-40).reverse();
    this.el.log.innerHTML = last.map((l) => `<li class="lg-${l.tone}"><span class="lg-r">R${l.round}</span>${escapeHtml(l.text)}</li>`).join('');
  }

  renderFooter() {
    if (!this.el.footer) return;
    const b = this.battle;
    const held = b.bridges.length > 0 && b.canHoldBridge(b.bridges[0]);
    this.el.footer.innerHTML = `
      <span class="ft-line">HIT = 81 + 4×(SPD − SPD) − cover − daze + mark · DMG = ATK×% − armor/24 + mark + empower · KILL when DMG ≥ HP</span>
      <span class="ft-line">Bridges turn 90° each round · toll 2 tokens · ${held ? 'held' : 'crossing lost'} · shoved ${b.shoves} · into canal ${b.bridgeFalls}</span>
      <span class="ft-line">AP ${b.apSpent} spent · ${b.ordersUsed} orders played · ${b.tokens} tokens left</span>
      <span class="ft-counts">14 classes · 56 skills · 36 relics · 28 runes · 28 foes · 10 bosses · 24 maps · 18 terrains · 24 edicts · 20 medals</span>`;
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
