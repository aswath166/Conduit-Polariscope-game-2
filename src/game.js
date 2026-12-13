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
