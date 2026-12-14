// The canal, drawn isometrically on a canvas: each cell is a diamond of its terrain's colour
// with a little depth, a glyph at its centre, units as standing tokens with a shadow and an
// HP bar, bridges as brass planks that turn, and an overlay for ranges, paths, targets and
// the boss's marked cells. The renderer reads the battle and draws it: it never changes it.

import { STATUSES } from '../battle/rules.js';

export const TILE_W = 56;
export const TILE_H = 28;

export function isoToScreen(x, y) {
  return { sx: (x - y) * (TILE_W / 2), sy: (x + y) * (TILE_H / 2) };
}

export function screenToIso(sx, sy) {
  const a = sx / (TILE_W / 2);
  const b = sy / (TILE_H / 2);
  return { x: Math.round((a + b) / 2), y: Math.round((b - a) / 2) };
}

const TEAM_RING = { ally: '#3fd0b8', foe: '#e0654a', boss: '#d9a441' };

export class Board {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.battle = null;
    this.overlay = null; // { cells: Map<"x,y", color>, path: [..], target: [x,y], telegraph: [[x,y]] }
    this.selected = null;
    this.hover = null;
    this.offset = { x: 0, y: 0 };
    this.zoom = 1;
    this.time = 0;
    this.floaters = [];
    this.handleMove = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const sx = ((ev.clientX - rect.left) * (canvas.width / rect.width) - this.offset.x) / this.zoom;
      const sy = ((ev.clientY - rect.top) * (canvas.height / rect.height) - this.offset.y) / this.zoom - TILE_H / 2;
      const cell = screenToIso(sx, sy);
      this.hover = cell;
      if (this.onHover) this.onHover(cell);
    };
    this.handleClick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const sx = ((ev.clientX - rect.left) * (canvas.width / rect.width) - this.offset.x) / this.zoom;
      const sy = ((ev.clientY - rect.top) * (canvas.height / rect.height) - this.offset.y) / this.zoom - TILE_H / 2;
      const cell = screenToIso(sx, sy);
      if (this.onCellClick) this.onCellClick(cell);
    };
    canvas.addEventListener('mousemove', this.handleMove);
    canvas.addEventListener('click', this.handleClick);
  }

  attach(battle) {
    this.battle = battle;
    this.floaters = [];
    this.center();
  }

  // Fit the whole grid in the canvas: the zoom is the larger of the width and height fits,
  // capped so a small map does not fill the screen with giant tiles.
  fit() {
    const b = this.battle;
    if (!b) { this.zoom = 1; return; }
    const w = (b.w + b.h) * (TILE_W / 2) + TILE_W;
    const h = (b.w + b.h) * (TILE_H / 2) + TILE_H * 2;
    this.zoom = Math.min(1.6, (this.canvas.width * 0.94) / w, (this.canvas.height * 0.9) / h);
  }

  center() {
    const b = this.battle;
    if (!b) return;
    this.fit();
    const mid = isoToScreen((b.w - 1) / 2, (b.h - 1) / 2);
    this.offset.x = this.canvas.width / 2 - mid.sx * this.zoom;
    this.offset.y = this.canvas.height / 2 - mid.sy * this.zoom;
  }

  setOverlay(overlay) { this.overlay = overlay; }

  float(text, x, y, color) {
    this.floaters.push({ text, x, y, color, life: 1 });
  }

  cellAtScreen(px, py) { return screenToIso(px, py); }

  // ---- the frame ----
  frame(dt = 0.016) {
    this.time += dt;
    const ctx = this.ctx;
    const b = this.battle;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!b) return;
    ctx.save();
    ctx.translate(this.offset.x, this.offset.y);
    ctx.scale(this.zoom, this.zoom);
    this.drawFloor(b);
    this.drawBridges(b);
    this.drawOverlay(b);
    this.drawUnits(b);
    this.drawFloaters(dt);
    ctx.restore();
  }

  drawFloor(b) {
    const ctx = this.ctx;
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        const t = b.terrainAt(x, y);
        const { sx, sy } = isoToScreen(x, y);
        // the side of the tile (depth)
        ctx.beginPath();
        ctx.moveTo(sx, sy + TILE_H);
        ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2);
        ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2 + 10);
        ctx.lineTo(sx, sy + TILE_H + 10);
        ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2 + 10);
        ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2);
        ctx.closePath();
        ctx.fillStyle = shade(t.tint, -28);
        ctx.fill();
        // the top diamond
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2);
        ctx.lineTo(sx, sy + TILE_H);
        ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2);
        ctx.closePath();
        ctx.fillStyle = t.tint;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
        // glyph
        if (t.glyph && t.id !== 'stone' && t.id !== 'water') {
          ctx.fillStyle = 'rgba(0,0,0,0.38)';
          ctx.font = '13px serif';
          ctx.textAlign = 'center';
          ctx.fillText(t.glyph, sx, sy + TILE_H / 2 + 4);
        }
        if (t.block) {
          // a wall stands up from the tile
          ctx.beginPath();
          ctx.moveTo(sx, sy - 16);
          ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2 - 16);
          ctx.lineTo(sx, sy + TILE_H - 16);
          ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2 - 16);
          ctx.closePath();
          ctx.fillStyle = shade(t.tint, 10);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.25)';
          ctx.stroke();
        }
      }
    }
  }

  drawBridges(b) {
    const ctx = this.ctx;
    for (const bridge of b.bridges) {
      for (const c of bridge.cells) {
        const { sx, sy } = isoToScreen(c.x, c.y);
        const horizontal = bridge.state === 0;
        ctx.save();
        ctx.translate(sx, sy + TILE_H / 2);
        ctx.rotate(horizontal ? 0 : Math.PI / 2);
        ctx.fillStyle = 'rgba(190,150,80,0.85)';
        ctx.fillRect(-TILE_W / 2 + 4, -5, TILE_W - 8, 10);
        ctx.strokeStyle = 'rgba(90,60,20,0.6)';
        for (let i = -TILE_W / 2 + 8; i < TILE_W / 2 - 4; i += 8) {
          ctx.beginPath();
          ctx.moveTo(i, -5);
          ctx.lineTo(i, 5);
          ctx.stroke();
        }
        ctx.restore();
      }
      // a little pin at the bridge's hinge
      const hinge = bridge.cells[0];
      if (hinge) {
        const { sx, sy } = isoToScreen(hinge.x, hinge.y);
        ctx.beginPath();
        ctx.arc(sx, sy + TILE_H / 2, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#d4a94a';
        ctx.fill();
      }
    }
  }

  drawOverlay(b) {
    const ov = this.overlay;
    if (!ov) return;
    const ctx = this.ctx;
    const cell = (x, y, fill, stroke) => {
      const { sx, sy } = isoToScreen(x, y);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2);
      ctx.lineTo(sx, sy + TILE_H);
      ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
    };
    if (ov.cells) for (const [key, color] of ov.cells) {
      const [x, y] = key.split(',').map(Number);
      cell(x, y, color, null);
    }
    if (ov.path) for (const [x, y] of ov.path) cell(x, y, 'rgba(255,255,255,0.18)', null);
    if (ov.telegraph) for (const [x, y] of ov.telegraph) {
      const pulse = 0.25 + 0.2 * Math.sin(this.time * 5);
      cell(x, y, `rgba(228,80,60,${pulse})`, 'rgba(228,80,60,0.9)');
    }
    if (ov.target) cell(ov.target[0], ov.target[1], 'rgba(255,255,255,0.1)', '#fff');
    if (this.hover) cell(this.hover.x, this.hover.y, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.35)');
  }

  drawUnits(b) {
    const ctx = this.ctx;
    const units = b.units.filter((u) => !u.fallen).sort((a, c) => (a.x + a.y) - (c.x + c.y));
    for (const u of units) {
      const { sx, sy } = isoToScreen(u.x, u.y);
      const bob = u === b.current ? Math.sin(this.time * 4) * 2 : 0;
      const cy = sy + TILE_H / 2 - 20 + bob;
      // shadow
      ctx.beginPath();
      ctx.ellipse(sx, sy + TILE_H / 2 + 2, 14, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fill();
      // body
      const ring = u === b.current ? '#ffffff' : TEAM_RING[u.kind === 'boss' ? 'boss' : u.side];
      ctx.beginPath();
      ctx.arc(sx, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = u.color;
      ctx.fill();
      ctx.lineWidth = u === b.current ? 3 : 2;
      ctx.strokeStyle = ring;
      ctx.stroke();
      // the class mark: the first letter
      ctx.fillStyle = '#14202a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(u.name[0], sx, cy + 1);
      // hp bar
      const w = 26;
      const ratio = u.hp / u.maxHp;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(sx - w / 2, cy - 21, w, 4);
      ctx.fillStyle = u.side === 'ally' ? '#4ed6a8' : '#e0654a';
      ctx.fillRect(sx - w / 2, cy - 21, w * ratio, 4);
      // status glyphs
      let gx = sx - w / 2;
      for (const key of Object.keys(u.statuses)) {
        const st = STATUSES[key];
        if (!st) continue;
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(gx + 4, cy - 27, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 7px sans-serif';
        ctx.fillText(st.glyph, gx + 4, cy - 26);
        gx += 10;
      }
      // a boss's wind-up marker
      if (u.telegraph) {
        ctx.strokeStyle = '#e4503c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, cy, 17 + Math.sin(this.time * 6) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.textBaseline = 'alphabetic';
    }
  }

  drawFloaters(dt) {
    const ctx = this.ctx;
    this.floaters = this.floaters.filter((f) => f.life > 0);
    for (const f of this.floaters) {
      f.life -= dt * 0.9;
      f.y -= dt * 26;
      const { sx, sy } = isoToScreen(f.x, f.y);
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, sx, sy);
      ctx.globalAlpha = 1;
    }
  }
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}
