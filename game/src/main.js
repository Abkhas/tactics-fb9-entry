// CLOCKWORKS: Canal of the Nine Gates. Boots the game, wires the screens to the battle,
// and runs the small loop that draws the board. Input: mouse on the canal, keys on menus.

import { Board } from './render/board.js';
import { Hud } from './ui/hud.js';
import { Screens } from './ui/screens.js';
import { createBattle } from './battle/battle.js';
import { CLASSES } from './data/classes.js';
import {
  loadMeta, saveMeta, loadRun, saveRun, clearRun, newRun, mapFor, battleSeed,
  rewardFor, applyRewards, earnedMedals, summarizeBattle,
} from './campaign/campaign.js';
import { shotMode, comboBattle, campaignShot, victoryShot, medalsShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const SHOT = shotMode();

const state = {
  meta: loadMeta(),
  run: null,
  battle: null,
  aim: null,          // the cell a skill is aimed at, waiting for a second click
  selectedSkill: 0,
  busy: false,
  finished: false,
};

const board = new Board($('board'));
let hud = null;

const screens = new Screens({
  onNewRun: () => {
    state.run = newRun(['locksmith', 'dykewright', 'bellkeeper']);
    screens.renderSelect(state.run, 0);
    screens.show('select');
  },
  onContinue: () => {
    const run = loadRun();
    if (!run) return;
    state.run = run;
    startBattle();
  },
  onSelectFocus: (i) => { selectFocus = i; screens.renderSelect(state.run, i); },
  onSelectToggle: (i) => {
    const run = state.run;
    const cls = CLASSES[i];
    if (!cls) return;
    const at = run.company.indexOf(cls.id);
    if (at >= 0) run.company.splice(at, 1);
    else if (run.company.length < 3) run.company.push(cls.id);
    selectFocus = screens.pickFocus(run, i);
    screens.renderSelect(run, selectFocus);
  },
  onBegin: () => { if (state.run.company.length === 3) startBattle(); },
  onNextMap: () => { saveRun(state.run); startBattle(); },
  onRetry: () => startBattle(),
  onTitle: () => { state.battle = null; board.attach(null); screens.renderTitle(state.meta, !!loadRun()); screens.show('title'); },
});

let selectFocus = 0;

// ---- boot ----
function boot() {
  if (SHOT === 'campaign') {
    state.run = campaignShot();
    screens.renderSelect(state.run, 0);
    screens.show('select');
    return;
  }
  if (SHOT === 'combo') {
    const { battle, run, target } = comboBattle();
    state.run = run;
    mountBattle(battle, { shortOrders: 3 });
    if (target) arm(target.x, target.y);
    return;
  }
  if (SHOT === 'medals') {
    const { run, medals } = medalsShot();
    state.run = run;
    screens.renderMedals(medals);
    screens.show('medals');
    return;
  }
  if (SHOT === 'victory') {
    const { battle, run, won } = victoryShot();
    state.run = run;
    mountBattle(battle);
    finishBattle(won);
    return;
  }
  screens.renderTitle(state.meta, !!loadRun());
  screens.show('title');
  requestAnimationFrame(loop);
}

// ---- battle ----
function startBattle() {
  const run = state.run;
  if (!run) return;
  const map = mapFor(run);
  const battle = createBattle({
    map, company: run.company, relics: run.relics, runes: run.runes, seed: battleSeed(run), rank: run.mapIndex,
    onEvent: (ev) => { if (ev.type === 'won') setTimeout(() => finishBattle(true), 350); if (ev.type === 'lost') setTimeout(() => finishBattle(false), 350); },
  });
  state.finished = false;
  saveRun(run);
  mountBattle(battle);
  battle.begin();
  afterTurn();
}

function mountBattle(battle, hudOpts = {}) {
  state.battle = battle;
  state.aim = null;
  state.selectedSkill = 0;
  state.busy = false;
  board.attach(battle);
  hud = new Hud(battle, {
    onSkill: (i) => { state.selectedSkill = i; state.aim = null; refreshOverlay(); },
    onEndTurn: () => { if (state.battle.current?.side === 'ally') endTurn(); },
  }, hudOpts);
  screens.show('battle');
  refresh();
}

function refresh() {
  const b = state.battle;
  if (!b) return;
  hud.render();
  refreshOverlay();
}

function refreshOverlay() {
  const b = state.battle;
  if (!b || !b.current) { board.setOverlay(null); return; }
  const u = b.current;
  const ov = { cells: new Map(), path: [], target: state.aim, telegraph: [] };
  // the boss's marked cells always show
  for (const x of b.units) if (x.telegraph) for (const [tx, ty] of x.telegraph.cells) ov.telegraph.push([tx, ty]);
  if (u.side === 'ally') {
    const cells = b.legalMoves(u);
    for (const [key] of cells) ov.cells.set(key, 'rgba(80,200,180,0.16)');
    const skill = u.skills[state.selectedSkill];
    if (skill && !u.usedSkill) {
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const d = Math.abs(x - u.x) + Math.abs(y - u.y);
        if (d >= 1 && d <= skill.range && (skill.shape !== 'line' || x === u.x || y === u.y)) {
          ov.cells.set(`${x},${y}`, 'rgba(230,150,80,0.14)');
        }
      }
    }
  }
  board.setOverlay(ov);
}

function afterTurn() {
  const b = state.battle;
  if (!b || state.finished) return;
  if (b.phase === 'won' || b.phase === 'lost') { finishBattle(b.phase === 'won'); return; }
  if (!b.current) { b.begin(); }
  refresh();
  if (b.current?.side === 'foe') {
    state.busy = true;
    setTimeout(() => {
      if (state.battle !== b || state.finished) return;
      b.runFoeTurn(b.current);
      b.endTurn();
      state.busy = false;
      afterTurn();
    }, 520);
  }
}

function endTurn() {
  const b = state.battle;
  if (!b || !b.current) return;
  b.endTurn();
  b.begin();
  state.aim = null;
  afterTurn();
}

function arm(x, y) {
  state.aim = [x, y];
  hud.target = [x, y];
  hud.render();
  refreshOverlay();
}

function onCell(cell) {
  const b = state.battle;
  if (!b || state.busy || state.finished) return;
  const u = b.current;
  if (!u || u.side !== 'ally') return;
  if (cell.x < 0 || cell.y < 0 || cell.x >= b.w || cell.y >= b.h) return;
  const there = b.unitAt(cell.x, cell.y);
  if (there && there.side !== 'ally' && !u.usedSkill) {
    if (state.aim && state.aim[0] === cell.x && state.aim[1] === cell.y) {
      const r = b.useSkill(u, state.selectedSkill, cell.x, cell.y);
      if (r && !r.refused) {
        state.aim = null;
        if (r.telegraph) { afterTurn(); return; }
        endTurn();
        return;
      }
    }
    arm(cell.x, cell.y);
    return;
  }
  if (!there) {
    const mv = b.moveTo(u, cell.x, cell.y);
    if (mv.ok) { refresh(); return; }
  }
  if (there && there.side === 'ally' && there !== u) {
    // aim a friendly order at a companion
    if (state.aim && state.aim[0] === cell.x && state.aim[1] === cell.y) {
      const r = b.useSkill(u, state.selectedSkill, cell.x, cell.y);
      if (r && !r.refused) { state.aim = null; endTurn(); return; }
    }
    arm(cell.x, cell.y);
  }
}

board.onCellClick = onCell;

// ---- the end of a battle ----
function finishBattle(won) {
  const b = state.battle;
  const run = state.run;
  if (!b || !run || state.finished) return;
  state.finished = true;
  const summary = summarizeBattle(b, run);
  const medals = earnedMedals(summary);
  for (const id of medals) if (!state.meta.medals.includes(id)) state.meta.medals.push(id);
  if (won) {
    state.meta.wins += 1;
    const picks = rewardFor(run);
    applyRewards(run, picks, b.map);
    saveRun(run);
    screens.renderVictory(b, run, picks, medals, true);
  } else {
    screens.renderVictory(b, run, [], medals, false);
  }
  saveMeta(state.meta);
  screens.show('victory');
  if (SHOT) requestAnimationFrame(loop);
}

// ---- drawing ----
let last = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  if (screens.current === 'battle' || SHOT === 'combo') board.frame(dt);
  requestAnimationFrame(loop);
}

// ---- keys ----
window.addEventListener('keydown', (ev) => {
  const s = screens.current;
  if (s === 'title') {
    if (ev.key === 'ArrowUp') { screens.menuMove(-1); screens.renderTitle(state.meta, !!loadRun()); }
    if (ev.key === 'ArrowDown') { screens.menuMove(1); screens.renderTitle(state.meta, !!loadRun()); }
    if (ev.key === 'Enter') screens.chooseMenu(screens.menuItems[screens.menuIndex]?.id);
  } else if (s === 'select') {
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      const d = ev.key === 'ArrowUp' ? -1 : 1;
      selectFocus = (selectFocus + d + 14) % 14;
      screens.renderSelect(state.run, selectFocus);
    }
    if (ev.key === 'Enter') screens.h.onSelectToggle(selectFocus);
    if (ev.key === ' ') { if (state.run.company.length === 3) startBattle(); }
    if (ev.key === 'Escape') screens.h.onTitle();
  } else if (s === 'catalog') {
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') screens.catalogMove(ev.key === 'ArrowLeft' ? -1 : 1);
    if (ev.key === 'Escape') screens.h.onTitle();
  } else if (s === 'medals') {
    if (ev.key === 'Escape') screens.h.onTitle();
  } else if (s === 'battle') {
    if (ev.key === 'Escape') screens.h.onTitle();
    if (ev.key === ' ') { ev.preventDefault(); if (state.battle?.current?.side === 'ally') endTurn(); }
    if (/^[1-4]$/.test(ev.key) && hud) {
      state.selectedSkill = Number(ev.key) - 1;
      state.aim = null;
      hud.render();
      refreshOverlay();
    }
  }
});

// ---- go ----
boot();
if (SHOT !== 'campaign' && SHOT !== 'victory') requestAnimationFrame(loop);
