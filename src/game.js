(function (global) {
  'use strict';

  const CP = (global.CP = global.CP || {});

  function angularDiff180(a, b) {
    let d = ((a - b) % 180 + 180) % 180;
    if (d > 90) d = 180 - d;
    return d;
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.renderer = new CP.Renderer(this.canvas);
      this.keys = new Set();
      this.draggingPolariscope = null;
      this.levelIndex = 0;
      this.skinId = localStorage.getItem('cp_skin') || (CP.SKINS ? CP.SKINS[0].id : 'cyan_relay');
      this.homeVisible = true;
      this.state = null;
      this.lastTime = performance.now();

      this._buildHomeUI();
      this._bindEvents();
      this.loadLevel(0, false);
      this._showHome(true);
      requestAnimationFrame((t) => this._loop(t));
    }

    _getCurrentSkin() {
      return CP.getSkinById ? CP.getSkinById(this.skinId) : null;
    }

    _buildHomeUI() {
      const levelGrid = document.getElementById('levelGrid');
      if (levelGrid) {
        levelGrid.innerHTML = '';
        CP.LEVELS.forEach((lvl, idx) => {
          const card = document.createElement('button');
          card.className = 'level-card';
          const timerTxt = lvl.timeLimit > 0 ? `${lvl.timeLimit}s Limit` : 'No Timer';
          const laneTxt = lvl.lanes.length > 1 ? `${lvl.lanes.length} Lanes` : '1 Lane';
          const filterTxt = `${lvl.polariscopes.length} Filter${lvl.polariscopes.length > 1 ? 's' : ''}`;
          card.innerHTML = `
            <span class="level-num">LEVEL ${idx + 1}${lvl.tutorialMode ? ' · TUTORIAL' : ''}</span>
            <span class="level-title">${lvl.name}</span>
            <span class="level-meta">${lvl.subtitle}</span>
            <div class="level-tags">
              <span class="tag">${laneTxt}</span>
              <span class="tag">${filterTxt}</span>
              <span class="tag">${timerTxt}</span>
            </div>
          `;
          card.addEventListener('click', () => {
            CP.audio.unlock();
            this.loadLevel(idx, true);
          });
          levelGrid.appendChild(card);
        });
      }

      const skinGrid = document.getElementById('skinGrid');
      if (skinGrid && CP.SKINS) {
        skinGrid.innerHTML = '';
        CP.SKINS.forEach((skin) => {
          const card = document.createElement('button');
          card.className = 'skin-card' + (skin.id === this.skinId ? ' selected' : '');
          card.dataset.skinId = skin.id;
          card.innerHTML = `
            <div class="skin-preview" style="background:${skin.tokenShell}; border-color:${skin.primary}; box-shadow:0 0 16px ${skin.primary}55">
              <div class="skin-core" style="background:${skin.tokenCore}; box-shadow:0 0 10px ${skin.tokenRing}"></div>
            </div>
            <span class="skin-name">${skin.name}</span>
            <span class="skin-desc">${skin.description}</span>
          `;
          card.addEventListener('click', () => {
            CP.audio.unlock();
            CP.audio.tick();
            this.skinId = skin.id;
            localStorage.setItem('cp_skin', skin.id);
            if (this.state) this.state.skin = skin;
            this._applyBrandColor(skin);
            skinGrid.querySelectorAll('.skin-card').forEach((el) => {
              el.classList.toggle('selected', el.dataset.skinId === skin.id);
            });
          });
          skinGrid.appendChild(card);
        });
        this._applyBrandColor(this._getCurrentSkin());
      }

      // Home tabs
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          CP.audio.unlock();
          const target = btn.dataset.tab;
          document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
        });
      });
    }

    _applyBrandColor(skin) {
      if (!skin) return;
      const dot = document.getElementById('brandDot');
      if (dot) {
        dot.style.background = skin.primary;
        dot.style.boxShadow = `0 0 10px ${skin.primary}`;
      }
    }

    _showHome(visible) {
      this.homeVisible = visible;
      const overlay = document.getElementById('homeOverlay');
      if (overlay) overlay.classList.toggle('hidden', !visible);
      const btnHome = document.getElementById('btnHome');
      if (btnHome) btnHome.classList.toggle('active', visible);
    }

    loadLevel(index, hideHome = true) {
      this.levelIndex = index;
      const lvl = JSON.parse(JSON.stringify(CP.LEVELS[index]));

      const polariscopes = lvl.polariscopes.map((p) => ({
        ...p,
        angle: p.startAngle,
        locked: false
      }));

      const tokens = lvl.lanes.map((lane) => ({
        id: `t_${lane.index}`,
        laneIndex: lane.index,
        x: lane.tokenStart.x,
        y: lane.tokenStart.y,
        vx: 0,
        vy: 0,
        radius: 14,
        docked: false,
        anchorActive: false,
        grounded: true
      }));

      this.state = {
        levelIndex: index,
        level: lvl,
        skin: this._getCurrentSkin(),
        status: 'PLAYING', // PLAYING | WIN | LOSE
        endReason: '',
        time: 0,
        timeRemaining: lvl.timeLimit,
        polariscopes,
        tokens,
        selectedLaneIndex: 0,
        selectedPolariscopeId: polariscopes[0].id,
        tutorialAlignedOnce: false,
        windState: lvl.wind.enabledAfterAlignment ? 'STANDBY' : 'IDLE',
        windTimer: lvl.wind.interval,
        windStreaks: [],
        surgeState: lvl.surge.enabledAfterAlignment ? 'STANDBY' : 'IDLE',
        surgeTimer: lvl.surge.interval,
        particles: [],
        shake: 0
      };

      this._updateBridgeAlignments(false);
      if (hideHome) this._showHome(false);
    }

    _bindEvents() {
      window.addEventListener('keydown', (e) => {
        CP.audio.unlock();
        const code = e.code;

        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
          e.preventDefault();
        }

        this.keys.add(code);

        if (code === 'KeyH') {
          this._showHome(!this.homeVisible);
          return;
        }
        if (this.homeVisible) return;

        if (code === 'KeyR') {
          this.loadLevel(this.levelIndex);
          return;
        }
        if (code === 'KeyM') {
          this._toggleMute();
          return;
        }
        if (code === 'Enter') {
          if (this.state.status === 'WIN') {
            const next = (this.levelIndex + 1) % CP.LEVELS.length;
            this.loadLevel(next);
          } else if (this.state.status === 'LOSE') {
            this.loadLevel(this.levelIndex);
          }
          return;
        }

        if (this.state.status !== 'PLAYING') return;

        if (code === 'Digit1') this._selectLane(0);
        if (code === 'Digit2') this._selectLane(1);
        if (code === 'Tab' || code === 'KeyW' || code === 'KeyS' || code === 'ArrowUp' || code === 'ArrowDown') {
          if (this.state.level.lanes.length > 1) {
            this._selectLane((this.state.selectedLaneIndex + 1) % this.state.level.lanes.length);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });

      this.canvas.addEventListener('mousedown', (e) => {
        CP.audio.unlock();
        if (this.state.status !== 'PLAYING') return;
        const pos = this._canvasPos(e);

        // Check polariscope hit
        for (const p of this.state.polariscopes) {
          const dist = Math.hypot(pos.x - p.x, pos.y - p.y);
          if (dist <= p.radius + 22) {
            this.draggingPolariscope = p;
            this._selectLane(p.laneIndex);
            this._setPolariscopeAngleFromPoint(p, pos.x, pos.y);
            return;
          }
        }

        // Otherwise select lane by vertical click
        if (this.state.level.lanes.length > 1) {
          const laneIdx = pos.y < 312 ? 0 : 1;
          this._selectLane(laneIdx);
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.draggingPolariscope || this.state.status !== 'PLAYING') return;
        const pos = this._canvasPos(e);
        this._setPolariscopeAngleFromPoint(this.draggingPolariscope, pos.x, pos.y);
      });

      window.addEventListener('mouseup', () => {
        this.draggingPolariscope = null;
      });

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          CP.audio.unlock();
          if (this.state.status !== 'PLAYING') return;
          const p = this._getSelectedPolariscope();
          if (!p) return;
          const step = e.shiftKey ? 1.5 : 4.5;
          p.angle += e.deltaY > 0 ? step : -step;
          CP.audio.tick();
        },
        { passive: false }
      );

      document.getElementById('btnHome').addEventListener('click', () => {
        CP.audio.unlock();
        this._showHome(!this.homeVisible);
      });
      document.getElementById('btnRestart').addEventListener('click', () => {
        CP.audio.unlock();
        this.loadLevel(this.levelIndex, true);
      });
      document.getElementById('btnMute').addEventListener('click', () => {
        CP.audio.unlock();
        this._toggleMute();
      });
    }

    _toggleMute() {
      const muted = CP.audio.toggleMute();
      const btn = document.getElementById('btnMute');
      if (btn) btn.textContent = muted ? '🔇 Muted' : '🔊 Audio';
    }

    _canvasPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * this.canvas.height
      };
    }

    _setPolariscopeAngleFromPoint(p, x, y) {
      const deg = (Math.atan2(y - p.y, x - p.x) * 180) / Math.PI;
      p.angle = deg;
      CP.audio.tick();
    }

    _selectLane(idx) {
      if (idx < 0 || idx >= this.state.level.lanes.length) return;
      this.state.selectedLaneIndex = idx;
      const p = this.state.polariscopes.find((item) => item.laneIndex === idx);
      if (p) this.state.selectedPolariscopeId = p.id;
    }

    _getSelectedPolariscope() {
      return this.state.polariscopes.find((p) => p.id === this.state.selectedPolariscopeId);
    }

    _loop(now) {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      this._update(dt);
      this.renderer.render(this.state);

      requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      const st = this.state;
      st.time += dt;
      st.shake = Math.max(0, st.shake - dt * 28);

      // Update particles even after WIN/LOSE
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }

      if (st.status !== 'PLAYING' || this.homeVisible) return;

      // Level timer
      if (st.level.timeLimit > 0) {
        st.timeRemaining -= dt;
        if (st.timeRemaining <= 0) {
          this._triggerLose('Substation stability timer expired before all relays docked.');
          return;
        }
      }

      // Keyboard polariscope rotation
      const selP = this._getSelectedPolariscope();
      if (selP) {
        const rotSpeed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 38 : 95;
        if (this.keys.has('KeyQ') || this.keys.has('BracketLeft')) {
          selP.angle -= rotSpeed * dt;
          CP.audio.tick();
        }
        if (this.keys.has('KeyE') || this.keys.has('BracketRight')) {
          selP.angle += rotSpeed * dt;
          CP.audio.tick();
        }
      }

      this._updateBridgeAlignments(true);
      this._updateWind(dt);
      this._updateSurge(dt);
      this._updateTokens(dt);
    }

    _updateBridgeAlignments(playAudio) {
      const st = this.state;
      for (const lane of st.level.lanes) {
        for (const b of lane.bridges) {
          const p = st.polariscopes.find((item) => item.id === b.polariscopeId);
          if (!p) continue;
          const diff = angularDiff180(p.angle, b.targetAngle);
          const rad = (diff * Math.PI) / 180;
          b.alignment = Math.pow(Math.cos(rad), 2);
          const wasLocked = b.locked;
          b.locked = diff <= b.tolerance;
          p.locked = b.locked;

          if (b.locked && !wasLocked && playAudio) {
            CP.audio.lockChime();
            this._spawnBurst(b.x + b.w / 2, b.y + 8, '#34d399', 14);
            if (!st.tutorialAlignedOnce) {
              st.tutorialAlignedOnce = true;
              if (st.windState === 'STANDBY') {
                st.windState = 'IDLE';
                st.windTimer = 2.8;
              }
              if (st.surgeState === 'STANDBY') {
                st.surgeState = 'IDLE';
                st.surgeTimer = 2.5;
              }
            }
          }
        }
      }
    }

    _updateWind(dt) {
      const st = this.state;
      if (st.windState === 'STANDBY') return;

      st.windTimer -= dt;
      if (st.windState === 'IDLE' && st.windTimer <= 0) {
        st.windState = 'WARN';
        st.windTimer = st.level.wind.warnDuration;
        CP.audio.gustWarn();
      } else if (st.windState === 'WARN' && st.windTimer <= 0) {
        st.windState = 'BLOW';
        st.windTimer = st.level.wind.blowDuration;
        CP.audio.gustBlow();
        st.windStreaks = Array.from({ length: 24 }, () => ({
          x: Math.random() * 1120,
          y: 80 + Math.random() * 500,
          len: 35 + Math.random() * 65,
          speed: 520 + Math.random() * 340
        }));
      } else if (st.windState === 'BLOW') {
        for (const s of st.windStreaks) {
          s.x += st.level.wind.direction * s.speed * dt;
          if (s.x + s.len < 0) s.x = 1120;
          if (s.x > 1120) s.x = -s.len;
        }
        if (st.windTimer <= 0) {
          st.windState = 'IDLE';
          st.windTimer = st.level.wind.interval;
        }
      }
    }

    _updateSurge(dt) {
      const st = this.state;
      if (st.surgeState === 'STANDBY') return;

      st.surgeTimer -= dt;
      if (st.surgeState === 'IDLE' && st.surgeTimer <= 0) {
        st.surgeState = 'WARN';
        st.surgeTimer = st.level.surge.warnDuration;
      } else if (st.surgeState === 'WARN' && st.surgeTimer <= 0) {
        st.surgeState = 'ACTIVE';
        st.surgeTimer = st.level.surge.activeDuration;
        st.shake = 5;
        CP.audio.surgeArc();
      } else if (st.surgeState === 'ACTIVE' && st.surgeTimer <= 0) {
        st.surgeState = 'IDLE';
        st.surgeTimer = st.level.surge.interval;
      }
    }

    _updateTokens(dt) {
      const st = this.state;
      const moveLeft = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
      const moveRight = this.keys.has('KeyD') || this.keys.has('ArrowRight');
      const brakeHeld = this.keys.has('Space');

      for (const token of st.tokens) {
        if (token.docked) continue;

        const lane = st.level.lanes[token.laneIndex];
        const isSelected = token.laneIndex === st.selectedLaneIndex;
        token.anchorActive = brakeHeld && token.grounded;

        // Player thruster nudge on selected token
        if (isSelected) {
          const accel = token.anchorActive ? 140 : 460;
          if (moveLeft) token.vx -= accel * dt;
          if (moveRight) token.vx += accel * dt;
        }

        // Wind gust force on unanchored lightweight tokens
        if (st.windState === 'BLOW' && token.grounded) {
          const windMult = token.anchorActive ? 0.14 : 1.0;
          token.vx += st.level.wind.direction * st.level.wind.force * windMult * dt;
        }

        // Friction
        const damping = token.anchorActive ? 10.5 : 4.2;
        token.vx *= Math.max(0, 1 - damping * dt);
        token.vx = Math.max(-240, Math.min(240, token.vx));
        token.x += token.vx * dt;

        // Check support (platforms or locked transparent bridges)
        let onPlatform = false;
        let onLockedBridge = false;
        let overUnalignedBridge = false;

        for (const plat of lane.platforms) {
          if (token.x >= plat.x - 4 && token.x <= plat.x + plat.w + 4) {
            onPlatform = true;
            break;
          }
        }

        for (const b of lane.bridges) {
          if (token.x >= b.x && token.x <= b.x + b.w) {
            if (b.locked) onLockedBridge = true;
            else overUnalignedBridge = true;
          }
        }

        const supported = (onPlatform || onLockedBridge) && token.y <= lane.y - token.radius + 4;
        if (supported) {
          token.y = lane.y - token.radius - 2;
          token.vy = 0;
          token.grounded = true;
        } else {
          token.grounded = false;
          token.vy += 680 * dt;
          token.y += token.vy * dt;

          if (token.y > lane.y + 82) {
            const reason = overUnalignedBridge
              ? 'Token fell through an unaligned transparent bridge!'
              : 'Lightweight token was pushed off an unguarded ledge!';
            this._triggerLose(reason);
            return;
          }
        }

        // Voltage surge collision
        if (st.surgeState === 'ACTIVE') {
          for (const sz of lane.surgeZones) {
            if (
              token.x + token.radius > sz.x &&
              token.x - token.radius < sz.x + sz.w &&
              token.y + token.radius > sz.y &&
              token.y - token.radius < sz.y + sz.h
            ) {
              this._spawnBurst(token.x, token.y, '#fb7185', 22);
              this._triggerLose('Token overloaded by an arcing voltage surge!');
              return;
            }
          }
        }

        // Dock collision
        const d = lane.dock;
        if (token.x >= d.x + 8 && token.x <= d.x + d.w - 8 && Math.abs(token.y - (lane.y - token.radius - 2)) < 16) {
          token.docked = true;
          token.x = d.x + d.w / 2;
          token.y = d.y + 34;
          token.vx = 0;
          CP.audio.dockSuccess();
          this._spawnBurst(token.x, token.y, '#34d399', 20);

          // Auto-select remaining undocked lane in Level 2
          const remaining = st.tokens.find((t) => !t.docked);
          if (remaining) {
            this._selectLane(remaining.laneIndex);
          } else {
            st.status = 'WIN';
            st.endReason =
              st.levelIndex === 0
                ? 'Stress lines aligned and relay token secured!'
                : 'Both split-lane relay tokens stabilized and docked!';
          }
        }
      }
    }

    _triggerLose(reason) {
      this.state.status = 'LOSE';
      this.state.endReason = reason;
      this.state.shake = 10;
      CP.audio.fail();
    }

    _spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 50 + Math.random() * 140;
        this.state.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: 2 + Math.random() * 3,
          color,
          life: 0.4 + Math.random() * 0.35,
          maxLife: 0.75
        });
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    CP.game = new Game();
  });
})(window);
