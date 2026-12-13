(function (global) {
  'use strict';

  const CP = (global.CP = global.CP || {});

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.w = canvas.width;
      this.h = canvas.height;
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();

      // Screen shake on surge/fail
      if (state.shake > 0.2) {
        const dx = (Math.random() - 0.5) * state.shake;
        const dy = (Math.random() - 0.5) * state.shake;
        ctx.translate(dx, dy);
      }

      this._drawBackground(ctx, state);
      this._drawConduits(ctx, state);

      for (const lane of state.level.lanes) {
        this._drawLane(ctx, state, lane);
      }

      for (const p of state.polariscopes) {
        this._drawPolariscope(ctx, state, p);
      }

      this._drawWindEffect(ctx, state);
      this._drawParticles(ctx, state);

      for (const token of state.tokens) {
        this._drawToken(ctx, state, token);
      }

      this._drawHUD(ctx, state);

      if (state.status === 'WIN' || state.status === 'LOSE') {
        this._drawEndOverlay(ctx, state);
      }

      ctx.restore();
    }

    _drawBackground(ctx, state) {
      const skin = state.skin || (CP.SKINS && CP.SKINS[0]);
      const grad = ctx.createLinearGradient(0, 0, 0, this.h);
      grad.addColorStop(0, skin ? skin.bgTop : '#070c16');
      grad.addColorStop(0.55, skin ? skin.bgMid : '#0b1322');
      grad.addColorStop(1, skin ? skin.bgBot : '#050911');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);

      // Subtle engineering grid
      ctx.strokeStyle = skin ? skin.gridColor : 'rgba(56, 189, 248, 0.045)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= this.w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, this.h);
        ctx.stroke();
      }
      for (let y = 60; y <= this.h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.w, y);
        ctx.stroke();
      }

      // Vertical substation trench girders
      ctx.fillStyle = 'rgba(15, 25, 42, 0.55)';
      for (const gx of [80, 320, 680, 1020]) {
        ctx.fillRect(gx, 64, 18, this.h - 64);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.strokeRect(gx, 64, 18, this.h - 64);
      }

      // Trench abyss glow at bottom
      const abyss = ctx.createLinearGradient(0, this.h - 90, 0, this.h);
      abyss.addColorStop(0, 'rgba(5, 9, 17, 0)');
      abyss.addColorStop(1, 'rgba(251, 113, 133, 0.08)');
      ctx.fillStyle = abyss;
      ctx.fillRect(0, this.h - 90, this.w, 90);

      // Lane divider in Level 2
      if (state.level.lanes.length > 1) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(30, 312);
        ctx.lineTo(this.w - 30, 312);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    _drawConduits(ctx, state) {
      for (const lane of state.level.lanes) {
        for (const b of lane.bridges) {
          const p = state.polariscopes.find((item) => item.id === b.polariscopeId);
          if (!p) continue;
          const locked = b.locked;
          const align = b.alignment || 0;
          const midX = b.x + b.w / 2;

          // Conduit pipe from polariscope to bridge center
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + p.radius);
          ctx.lineTo(midX, b.y);
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)';
          ctx.stroke();

          // Plasma stream inside conduit
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + p.radius);
          ctx.lineTo(midX, b.y);
          ctx.lineWidth = 2 + align * 2.5;
          ctx.strokeStyle = locked
            ? 'rgba(52, 211, 153, 0.9)'
            : `rgba(56, 189, 248, ${0.2 + align * 0.65})`;
          ctx.shadowColor = locked ? '#34d399' : '#38bdf8';
          ctx.shadowBlur = locked ? 14 : 6;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    _drawLane(ctx, state, lane) {
      // Lane label
      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(lane.label, 24, lane.y - 16);

      // Platforms
      for (const plat of lane.platforms) {
        this._drawPlatform(ctx, plat);
      }

      // Transparent Bridges with photoelastic stress lines
      for (const bridge of lane.bridges) {
        this._drawTransparentBridge(ctx, state, bridge);
      }

      // Relay Dock
      this._drawDock(ctx, lane.dock, state.time);

      // Surge Zones
      for (const sz of lane.surgeZones) {
        this._drawSurgeZone(ctx, state, sz);
      }
    }

    _drawPlatform(ctx, plat) {
      ctx.save();
      const grad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
      grad.addColorStop(0, '#26354d');
      grad.addColorStop(1, '#131d2e');
      ctx.fillStyle = grad;
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 4);
      ctx.fill();

      ctx.strokeStyle = '#3b5175';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top metallic rail highlight
      ctx.fillStyle = '#4f6d9a';
      ctx.fillRect(plat.x + 2, plat.y, plat.w - 4, 3);

      // Unguarded ledge hazard markers
      const drawHazard = (hx) => {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(hx, plat.y, 16, 5);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(hx + 4, plat.y, 4, 5);
        ctx.fillRect(hx + 12, plat.y, 4, 5);

        // Subtle drop-off arrow
        ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.font = '700 10px sans-serif';
        ctx.fillText('!', hx + 6, plat.y - 6);
      };

      if (plat.unguardedLeft) drawHazard(plat.x);
      if (plat.unguardedRight) drawHazard(plat.x + plat.w - 16);

      ctx.restore();
    }

    _drawTransparentBridge(ctx, state, bridge) {
      const align = bridge.alignment || 0;
      const locked = !!bridge.locked;
      const t = state.time;

      ctx.save();

