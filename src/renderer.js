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

      // Glassy bridge deck
      const baseAlpha = locked ? 0.28 : 0.08 + align * 0.14;
      ctx.fillStyle = locked
        ? `rgba(52, 211, 153, ${baseAlpha})`
        : `rgba(56, 189, 248, ${baseAlpha})`;
      ctx.fillRect(bridge.x, bridge.y, bridge.w, bridge.h);

      // Clip to bridge interior for photoelastic stress lines
      ctx.beginPath();
      ctx.rect(bridge.x, bridge.y, bridge.w, bridge.h);
      ctx.clip();

      // Photoelastic stress-line interference curves
      const lineCount = 7;
      for (let i = 0; i < lineCount; i++) {
        const ratio = i / (lineCount - 1);
        const hue = locked
          ? 155 + Math.sin(t * 2.5 + i * 0.7) * 28
          : 195 + i * 18;
        const alpha = locked ? 0.92 : 0.12 + align * 0.65;

        ctx.beginPath();
        const yOff = bridge.y + 3 + ratio * (bridge.h - 6);
        for (let sx = 0; sx <= bridge.w; sx += 12) {
          const wave = Math.sin((sx / bridge.w) * Math.PI * 3 + i * 0.9 + t * (locked ? 3.2 : 1.0));
          const amp = (1 - align * 0.55) * 4.5 + (locked ? 1.5 : 0);
          const py = yOff + wave * amp;
          if (sx === 0) ctx.moveTo(bridge.x + sx, py);
          else ctx.lineTo(bridge.x + sx, py);
        }
        ctx.strokeStyle = `hsla(${hue}, 95%, ${locked ? 68 : 58}%, ${alpha})`;
        ctx.lineWidth = locked ? 2.0 : 1.2;
        ctx.stroke();
      }

      // Cross-hatched stress lattice when near lock
      if (align > 0.55) {
        ctx.strokeStyle = locked
          ? 'rgba(167, 243, 208, 0.45)'
          : `rgba(125, 211, 252, ${(align - 0.55) * 0.6})`;
        ctx.lineWidth = 1;
        for (let sx = 0; sx < bridge.w + 20; sx += 22) {
          ctx.beginPath();
          ctx.moveTo(bridge.x + sx, bridge.y);
          ctx.lineTo(bridge.x + sx - 14, bridge.y + bridge.h);
          ctx.stroke();
        }
      }

      ctx.restore();

      // Bridge border
      ctx.save();
      if (locked) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 12;
        ctx.strokeRect(bridge.x, bridge.y, bridge.w, bridge.h);
      } else {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.3 + align * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(bridge.x, bridge.y, bridge.w, bridge.h);
        ctx.setLineDash([]);
      }

      // Status caption below bridge
      ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = locked ? '#34d399' : 'rgba(148, 163, 184, 0.75)';
      const pct = Math.round(align * 100);
      ctx.fillText(
        locked ? `STRESS LOCKED (${pct}%)` : `UNALIGNED (${pct}%)`,
        bridge.x + bridge.w / 2,
        bridge.y + bridge.h + 15
      );
      ctx.restore();
    }

    _drawDock(ctx, dock, time) {
      ctx.save();
      const pulse = 0.6 + 0.4 * Math.sin(time * 4);
      drawRoundedRect(ctx, dock.x, dock.y, dock.w, dock.h, 8);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fill();
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.55 + pulse * 0.35})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Target chevron
      ctx.fillStyle = '#34d399';
      ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DOCK', dock.x + dock.w / 2, dock.y + 18);

      ctx.beginPath();
      const cx = dock.x + dock.w / 2;
      const cy = dock.y + 34;
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    _drawSurgeZone(ctx, state, sz) {
      const sState = state.surgeState; // 'STANDBY' | 'IDLE' | 'WARN' | 'ACTIVE'
      const ctx2 = ctx;
      ctx2.save();

      // Overhead emitter coil
      const ex = sz.x + sz.w / 2;
      const ey = sz.y;
      ctx2.fillStyle = '#1e293b';
      drawRoundedRect(ctx2, ex - 22, ey - 14, 44, 14, 4);
      ctx2.fill();
      ctx2.strokeStyle = sState === 'ACTIVE' ? '#fb7185' : sState === 'WARN' ? '#fbbf24' : '#475569';
      ctx2.lineWidth = 1.5;
      ctx2.stroke();

      if (sState === 'WARN') {
        const blink = 0.35 + 0.45 * Math.abs(Math.sin(state.time * 14));
        ctx2.fillStyle = `rgba(251, 191, 36, ${blink * 0.25})`;
        ctx2.fillRect(sz.x, sz.y, sz.w, sz.h);
        ctx2.strokeStyle = `rgba(251, 191, 36, ${blink})`;
        ctx2.setLineDash([4, 4]);
        ctx2.strokeRect(sz.x, sz.y, sz.w, sz.h);
        ctx2.setLineDash([]);

        ctx2.fillStyle = '#fbbf24';
        ctx2.font = '700 10px "JetBrains Mono", Consolas, monospace';
        ctx2.textAlign = 'center';
        ctx2.fillText('SURGE!', ex, ey - 20);
      } else if (sState === 'ACTIVE') {
        ctx2.fillStyle = 'rgba(251, 113, 133, 0.22)';
        ctx2.fillRect(sz.x, sz.y, sz.w, sz.h);

        // Jagged lightning bolts
        for (let b = 0; b < 3; b++) {
          ctx2.beginPath();
          let lx = ex + (b - 1) * 14;
          let ly = ey;
          ctx2.moveTo(lx, ly);
          const steps = 6;
          for (let s = 1; s <= steps; s++) {
            lx = ex + (b - 1) * 10 + (Math.random() - 0.5) * 26;
            ly = ey + (sz.h / steps) * s;
            ctx2.lineTo(lx, ly);
          }
          ctx2.strokeStyle = b === 1 ? '#ffffff' : '#fb7185';
          ctx2.lineWidth = b === 1 ? 2.5 : 1.8;
          ctx2.shadowColor = '#fb7185';
          ctx2.shadowBlur = 14;
          ctx2.stroke();
        }
      } else if (sState === 'STANDBY') {
        ctx2.fillStyle = 'rgba(148, 163, 184, 0.45)';
        ctx2.font = '600 9px "JetBrains Mono", Consolas, monospace';
        ctx2.textAlign = 'center';
        ctx2.fillText('STANDBY', ex, ey - 19);
      }

      ctx2.restore();
    }

    _drawPolariscope(ctx, state, p) {
      const isSelected = state.selectedPolariscopeId === p.id;
      const locked = p.locked;
      const rad = (p.angle * Math.PI) / 180;
      const targetRad = (p.targetAngle * Math.PI) / 180;

      ctx.save();
      ctx.translate(p.x, p.y);

      // Selection halo
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Outer bezel
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = locked ? '#34d399' : isSelected ? '#38bdf8' : '#334155';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Degree ticks
      for (let deg = 0; deg < 360; deg += 15) {
        const a = (deg * Math.PI) / 180;
        const inner = deg % 45 === 0 ? p.radius - 9 : p.radius - 5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (p.radius - 1), Math.sin(a) * (p.radius - 1));
        ctx.strokeStyle = deg % 45 === 0 ? 'rgba(226, 232, 240, 0.5)' : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Subtle target resonance marker (both 180-deg poles)
      for (const offset of [0, Math.PI]) {
        const ta = targetRad + offset;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 4, ta - 0.12, ta + 0.12);
        ctx.strokeStyle = locked ? '#34d399' : 'rgba(251, 191, 36, 0.75)';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }

      // Rotating cross-filter lens
      ctx.save();
      ctx.rotate(rad);

      ctx.beginPath();
      ctx.arc(0, 0, p.radius - 11, 0, Math.PI * 2);
      ctx.fillStyle = locked ? 'rgba(52, 211, 153, 0.16)' : 'rgba(56, 189, 248, 0.12)';
      ctx.fill();

      // Cross-filter polarization grid lines
      ctx.strokeStyle = locked ? 'rgba(110, 231, 183, 0.85)' : 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.5;
      const rIn = p.radius - 13;
      ctx.beginPath();
      ctx.moveTo(-rIn, 0);
      ctx.lineTo(rIn, 0);
      ctx.moveTo(0, -rIn);
      ctx.lineTo(0, rIn);
      ctx.stroke();

      // Primary axis pointer
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rIn + 4, 0);
      ctx.strokeStyle = locked ? '#34d399' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Handle knob
      ctx.beginPath();
      ctx.arc(rIn, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();

      ctx.restore();

      // Center core
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = locked ? '#34d399' : '#38bdf8';
      ctx.fill();

      // Label & angle readout
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      const dispDeg = Math.round(((p.angle % 180) + 180) % 180);
      ctx.fillText(`${p.label} · ${dispDeg}°`, 0, -p.radius - 16);

      ctx.restore();
    }

    _drawToken(ctx, state, token) {
      const skin = state.skin || (CP.SKINS && CP.SKINS[0]);
      const isSelected = token.laneIndex === state.selectedLaneIndex;
      ctx.save();
      ctx.translate(token.x, token.y);

      // Magnetic brake field
      if (token.anchorActive) {
        ctx.beginPath();
        ctx.arc(0, 0, token.radius + 9, 0, Math.PI * 2);
        ctx.strokeStyle = skin ? skin.accent : '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Active lane selection indicator above token
      if (isSelected && !token.docked) {
        ctx.beginPath();
        ctx.moveTo(-6, -token.radius - 13);
        ctx.lineTo(6, -token.radius - 13);
        ctx.lineTo(0, -token.radius - 6);
        ctx.closePath();
        ctx.fillStyle = skin ? skin.primary : '#38bdf8';
        ctx.fill();
      }

      // Outer shell
      ctx.beginPath();
      ctx.arc(0, 0, token.radius, 0, Math.PI * 2);
      ctx.fillStyle = token.docked ? (skin ? skin.secondary : '#10b981') : (skin ? skin.tokenShell : '#0f172a');
      ctx.fill();
      ctx.strokeStyle = token.docked
        ? '#a7f3d0'
        : isSelected
          ? (skin ? skin.primary : '#38bdf8')
          : (skin ? skin.tokenRing : '#94a3b8');
      ctx.lineWidth = 2.5;
      ctx.shadowColor = token.docked ? (skin ? skin.secondary : '#34d399') : (skin ? skin.primary : '#38bdf8');
      ctx.shadowBlur = token.docked ? 16 : 8;
      ctx.stroke();

      // Inner plasma core
      ctx.beginPath();
      ctx.arc(0, 0, token.radius * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = token.docked ? '#ecfdf5' : (skin ? skin.tokenCore : '#38bdf8');
      ctx.fill();

      ctx.restore();
    }

    _drawWindEffect(ctx, state) {
      if (state.windState === 'IDLE' || state.windState === 'STANDBY') return;
      ctx.save();

      if (state.windState === 'WARN') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.fillRect(0, 64, this.w, this.h - 64);
      } else if (state.windState === 'BLOW') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 2;
        for (const streak of state.windStreaks) {
          ctx.beginPath();
          ctx.moveTo(streak.x, streak.y);
          ctx.lineTo(streak.x + streak.len, streak.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _drawParticles(ctx, state) {
      ctx.save();
      for (const pt of state.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawHUD(ctx, state) {
      ctx.save();
      // Top HUD bar
      ctx.fillStyle = 'rgba(10, 16, 29, 0.88)';
      ctx.fillRect(0, 0, this.w, 60);
      ctx.strokeStyle = '#1e2d47';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 60);
      ctx.lineTo(this.w, 60);
      ctx.stroke();

      // Level Title
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 14px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(state.level.name, 20, 25);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px Inter, sans-serif';
      ctx.fillText(state.level.subtitle, 20, 44);

      // Status Pills on right
      let rx = this.w - 20;

      // Timer pill (if timed)
      if (state.level.timeLimit > 0) {
        const rem = Math.max(0, Math.ceil(state.timeRemaining));
        const urgent = rem <= 15;
        rx = this._drawPill(
          ctx,
          rx,
          16,
          `TIME ${rem}s`,
          urgent ? '#fb7185' : '#e2e8f0',
          urgent ? 'rgba(251,113,133,0.18)' : 'rgba(30,41,59,0.8)'
        );
      }

      // Surge Pill
      const sMap = {
        STANDBY: { txt: 'SURGE: STANDBY', col: '#94a3b8', bg: 'rgba(30,41,59,0.75)' },
        IDLE: { txt: `SURGE IN ${Math.max(0, state.surgeTimer).toFixed(1)}s`, col: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
        WARN: { txt: '⚡ SURGE CHARGING!', col: '#fbbf24', bg: 'rgba(251,191,36,0.18)' },
        ACTIVE: { txt: '⚡ VOLTAGE ARC!', col: '#fb7185', bg: 'rgba(251,113,133,0.22)' }
      };
      const sp = sMap[state.surgeState];
      rx = this._drawPill(ctx, rx, 16, sp.txt, sp.col, sp.bg);

      // Wind Pill
      const wMap = {
        STANDBY: { txt: 'WIND: CALM', col: '#94a3b8', bg: 'rgba(30,41,59,0.75)' },
        IDLE: { txt: `GUST IN ${Math.max(0, state.windTimer).toFixed(1)}s`, col: '#7dd3fc', bg: 'rgba(56,189,248,0.12)' },
        WARN: { txt: '⇠ GUST WARNING!', col: '#fbbf24', bg: 'rgba(251,191,36,0.18)' },
        BLOW: { txt: '⇠ WIND GUSTING!', col: '#38bdf8', bg: 'rgba(56,189,248,0.24)' }
      };
      const wp = wMap[state.windState];
      rx = this._drawPill(ctx, rx, 16, wp.txt, wp.col, wp.bg);

      // Docked count
      const dockedCount = state.tokens.filter((t) => t.docked).length;
      this._drawPill(
        ctx,
        rx,
        16,
        `DOCKED ${dockedCount}/${state.tokens.length}`,
        dockedCount === state.tokens.length ? '#34d399' : '#e2e8f0',
        'rgba(30,41,59,0.8)'
      );

      // Tutorial Banner in Level 1
      if (state.level.tutorialMode && state.status === 'PLAYING') {
        const msg = !state.tutorialAlignedOnce
          ? 'STEP 1: Rotate the Polariscope (Drag dial / Scroll / Q-E) to highlight bridge stress lines before surges begin.'
          : 'STEP 2: Stress lines locked! Nudge token (A / D or →) to the DOCK. Hold SPACE to brake against wind gusts & wait out voltage arcs.';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        drawRoundedRect(ctx, 180, this.h - 46, this.w - 360, 30, 8);
        ctx.fill();
        ctx.strokeStyle = !state.tutorialAlignedOnce ? '#38bdf8' : '#34d399';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(msg, this.w / 2, this.h - 27);
      }

      ctx.restore();
    }

    _drawPill(ctx, rightX, y, text, color, bg) {
      ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
      const tw = ctx.measureText(text).width;
      const pw = tw + 18;
      const x = rightX - pw;
      drawRoundedRect(ctx, x, y, pw, 26, 6);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(text, x + pw / 2, y + 17);
      return x - 10;
    }

    _drawEndOverlay(ctx, state) {
      ctx.save();
      ctx.fillStyle = 'rgba(5, 9, 17, 0.78)';
      ctx.fillRect(0, 0, this.w, this.h);

      const bw = 480;
      const bh = 230;
      const bx = (this.w - bw) / 2;
      const by = (this.h - bh) / 2;

      drawRoundedRect(ctx, bx, by, bw, bh, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      const isWin = state.status === 'WIN';
      ctx.strokeStyle = isWin ? '#34d399' : '#fb7185';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isWin ? '#34d399' : '#fb7185';
      ctx.font = '800 26px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(
        isWin
          ? state.levelIndex < CP.LEVELS.length - 1
            ? `BAY 0${state.levelIndex + 1} CLEARED`
            : 'ALL 5 BAYS SECURED!'
          : 'RELAY FAILURE',
        this.w / 2,
        by + 58
      );

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 14px Inter, sans-serif';
      ctx.fillText(state.endReason || '', this.w / 2, by + 98);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 12px "JetBrains Mono", Consolas, monospace';
      const nextNum = state.levelIndex + 2;
      const actionHint = isWin
        ? state.levelIndex < CP.LEVELS.length - 1
          ? `Press [ENTER] for Level ${nextNum}   ·   [R] Replay   ·   [H] Home`
          : 'Press [ENTER] to Replay from Level 1   ·   [H] Home'
        : 'Press [R] or [ENTER] for Instant Restart   ·   [H] Home';
      ctx.fillText(actionHint, this.w / 2, by + 165);

      ctx.restore();
    }
  }

  CP.Renderer = Renderer;
})(window);
