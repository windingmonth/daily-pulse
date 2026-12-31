import type { HudSnapshot, InputState, UpgradeChoice, UpgradeId } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onTriggerBomb: () => void;
  onPickUpgrade: (id: UpgradeId) => void;
}

const UPGRADE_BADGES: Array<{ id: UpgradeId; icon: string; short: string }> = [
  { id: 'mainWeapon', icon: '⚡', short: '主炮' },
  { id: 'wingman', icon: '🛸', short: '僚机' },
  { id: 'damage', icon: '🔥', short: '伤害' },
  { id: 'fireRate', icon: '⚙️', short: '射速' },
  { id: 'shield', icon: '🛡️', short: '护盾' },
  { id: 'moveSpeed', icon: '🚀', short: '移速' },
  { id: 'pickupRange', icon: '🧲', short: '磁吸' },
  { id: 'bombCapacity', icon: '💥', short: '炸弹' },
];

export class GameUI {
  private readonly root: HTMLElement;
  private readonly callbacks: UiCallbacks;
  private readonly input: InputState;

  // Dynamic elements cached for zero-churn 60fps updates
  private titleOverlay!: HTMLElement;
  private hudOverlay!: HTMLElement;
  private pauseOverlay!: HTMLElement;
  private levelUpOverlay!: HTMLElement;
  private gameOverOverlay!: HTMLElement;
  private upgradeCardsEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private bossBarWrap!: HTMLElement;
  private bossNameEl!: HTMLElement;
  private bossHpFill!: HTMLElement;

  private scoreEl!: HTMLElement;
  private highScoreEl!: HTMLElement;
  private waveEl!: HTMLElement;
  private diffEl!: HTMLElement;
  private levelEl!: HTMLElement;
  private hpFill!: HTMLElement;
  private hpText!: HTMLElement;
  private shieldFill!: HTMLElement;
  private shieldText!: HTMLElement;
  private xpFill!: HTMLElement;
  private bombIconsEl!: HTMLElement;
  private bombBtnEl!: HTMLButtonElement;
  private upgradeBarEl!: HTMLElement;
  private pauseBtnEl!: HTMLButtonElement;
  private muteBtnEl!: HTMLButtonElement;
  private fpsEl!: HTMLElement;
  private comboEl!: HTMLElement;

  private finalScoreEl!: HTMLElement;
  private finalHighEl!: HTMLElement;
  private finalWaveEl!: HTMLElement;
  private finalKillsEl!: HTMLElement;
  private finalLevelEl!: HTMLElement;
  private finalTimeEl!: HTMLElement;

  private toastTimeout = 0;

  constructor(root: HTMLElement, input: InputState, callbacks: UiCallbacks) {
    this.root = root;
    this.input = input;
    this.callbacks = callbacks;
    this.buildDom();
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- Playing HUD -->
      <div class="hud-layer hidden" id="hud-layer">
        <div class="hud-top">
          <div class="hud-panel hud-vitals">
            <div class="stat-row">
              <span class="label">HP</span>
              <div class="bar bar-hp"><div class="bar-fill" id="hp-fill"></div></div>
              <span class="val" id="hp-text">100/100</span>
            </div>
            <div class="stat-row">
              <span class="label">SHD</span>
              <div class="bar bar-shield"><div class="bar-fill" id="shield-fill"></div></div>
              <span class="val" id="shield-text">60/60</span>
            </div>
            <div class="stat-row">
              <span class="label xp-label" id="level-el">LV.1</span>
              <div class="bar bar-xp"><div class="bar-fill" id="xp-fill"></div></div>
              <span class="val fps-val" id="fps-el">60 FPS</span>
            </div>
          </div>

          <div class="hud-center">
            <div class="score-wrap">
              <div class="score-num" id="score-el">0</div>
              <div class="score-sub">
                <span>BEST <b id="best-el">0</b></span>
                <span class="combo-badge hidden" id="combo-el">x1</span>
              </div>
            </div>
            <div class="wave-pill">
              <span id="wave-el">WAVE 1</span>
              <span class="sep">•</span>
              <span id="diff-el">D 1.00</span>
            </div>
          </div>

          <div class="hud-actions">
            <button type="button" class="icon-btn" id="btn-mute" title="静音">🔊</button>
            <button type="button" class="icon-btn" id="btn-pause" title="暂停 (P)">⏸</button>
            <button type="button" class="icon-btn" id="btn-restart-hud" title="重开">↻</button>
          </div>
        </div>

        <!-- Boss / Elite HP Bar -->
        <div class="boss-bar-wrap hidden" id="boss-bar-wrap">
          <div class="boss-name" id="boss-name">星渊无畏舰</div>
          <div class="boss-track"><div class="boss-fill" id="boss-hp-fill"></div></div>
        </div>

        <!-- Center Event Toast -->
        <div class="toast hidden" id="game-toast"></div>

        <!-- Bottom Bar: Upgrades + Bombs -->
        <div class="hud-bottom">
          <div class="upgrade-chips" id="upgrade-bar"></div>
          <button type="button" class="bomb-btn" id="btn-bomb" title="清屏炸弹 (Space / B)">
            <span class="bomb-label">NOVA [SPACE]</span>
            <span class="bomb-icons" id="bomb-icons"></span>
          </button>
        </div>

        <!-- Touch Virtual Joystick -->
        <div class="joystick-zone" id="joystick-zone">
          <div class="joystick-base" id="joystick-base">
            <div class="joystick-knob" id="joystick-knob"></div>
          </div>
        </div>
      </div>

      <!-- Title Overlay -->
      <div class="modal-backdrop title-backdrop" id="title-overlay">
        <div class="title-card">
          <div class="badge-pill">⚡ 3D 竖版卷轴射击 · 无限波次</div>
          <h1 class="game-title">STAR VIPER<span>3D</span></h1>
          <p class="game-subtitle">低多边形星际战机 · 自动射击 · 道具掉落 · 三选一肉鸽强化</p>
          <button type="button" class="primary-cta" id="btn-start">
            <span>立即出击</span>
            <small>START MISSION</small>
          </button>
          <div class="controls-grid">
            <div><kbd>WASD</kbd> / <kbd>↑↓←→</kbd> 移动战机</div>
            <div><kbd>鼠标拖拽</kbd> / <kbd>触屏摇杆</kbd> 精准走位</div>
            <div><kbd>SPACE</kbd> / <kbd>B</kbd> 释放清屏核爆</div>
            <div><kbd>P</kbd> / <kbd>ESC</kbd> 暂停游戏</div>
          </div>
        </div>
      </div>

      <!-- Pause Overlay -->
      <div class="modal-backdrop hidden" id="pause-overlay">
        <div class="dialog-card">
          <h2>战局已暂停</h2>
          <p class="muted">调整呼吸，准备迎接下一波弹幕</p>
          <div class="dialog-actions">
            <button type="button" class="primary-cta" id="btn-resume">继续战斗</button>
            <button type="button" class="secondary-cta" id="btn-restart-pause">重新开始</button>
          </div>
        </div>
      </div>

      <!-- Level Up 3-Choice Modal -->
      <div class="modal-backdrop hidden" id="levelup-overlay">
        <div class="levelup-panel">
          <div class="badge-pill glow-purple">LEVEL UP · 战机进化</div>
          <h2>选择一项强化模组</h2>
          <div class="upgrade-grid" id="upgrade-cards"></div>
        </div>
      </div>

      <!-- Game Over Overlay -->
      <div class="modal-backdrop hidden" id="gameover-overlay">
        <div class="dialog-card gameover-card">
          <div class="badge-pill glow-red">MISSION FAILED</div>
          <h2>战机坠毁</h2>
          <div class="stats-grid">
            <div><span>最终得分</span><strong id="final-score">0</strong></div>
            <div><span>历史最高</span><strong id="final-high">0</strong></div>
            <div><span>抵达波次</span><strong id="final-wave">1</strong></div>
            <div><span>击毁敌机</span><strong id="final-kills">0</strong></div>
            <div><span>战机等级</span><strong id="final-level">1</strong></div>
            <div><span>作战时长</span><strong id="final-time">00:00</strong></div>
          </div>
          <button type="button" class="primary-cta" id="btn-restart-over">再次出击</button>
        </div>
      </div>
    `;

    const q = <T extends HTMLElement>(id: string) => this.root.querySelector(`#${id}`) as T;
    this.titleOverlay = q('title-overlay');
    this.hudOverlay = q('hud-layer');
    this.pauseOverlay = q('pause-overlay');
    this.levelUpOverlay = q('levelup-overlay');
    this.gameOverOverlay = q('gameover-overlay');
    this.upgradeCardsEl = q('upgrade-cards');
    this.toastEl = q('game-toast');
    this.bossBarWrap = q('boss-bar-wrap');
    this.bossNameEl = q('boss-name');
    this.bossHpFill = q('boss-hp-fill');

    this.scoreEl = q('score-el');
    this.highScoreEl = q('best-el');
    this.waveEl = q('wave-el');
    this.diffEl = q('diff-el');
    this.levelEl = q('level-el');
    this.hpFill = q('hp-fill');
    this.hpText = q('hp-text');
    this.shieldFill = q('shield-fill');
    this.shieldText = q('shield-text');
    this.xpFill = q('xp-fill');
    this.bombIconsEl = q('bomb-icons');
    this.bombBtnEl = q('btn-bomb');
    this.upgradeBarEl = q('upgrade-bar');
    this.pauseBtnEl = q('btn-pause');
    this.muteBtnEl = q('btn-mute');
    this.fpsEl = q('fps-el');
    this.comboEl = q('combo-el');

    this.finalScoreEl = q('final-score');
    this.finalHighEl = q('final-high');
    this.finalWaveEl = q('final-wave');
    this.finalKillsEl = q('final-kills');
    this.finalLevelEl = q('final-level');
    this.finalTimeEl = q('final-time');

    q('btn-start').addEventListener('click', () => this.callbacks.onStart());
    q('btn-resume').addEventListener('click', () => this.callbacks.onTogglePause());
    q('btn-restart-pause').addEventListener('click', () => this.callbacks.onRestart());
    q('btn-restart-over').addEventListener('click', () => this.callbacks.onRestart());
    q('btn-restart-hud').addEventListener('click', () => this.callbacks.onRestart());
    this.pauseBtnEl.addEventListener('click', () => this.callbacks.onTogglePause());
    this.muteBtnEl.addEventListener('click', () => this.callbacks.onToggleMute());
    this.bombBtnEl.addEventListener('click', () => this.callbacks.onTriggerBomb());

    this.bindJoystick(q('joystick-zone'), q('joystick-base'), q('joystick-knob'));
  }

  private bindJoystick(zone: HTMLElement, base: HTMLElement, knob: HTMLElement): void {
    let activePointerId: number | null = null;
    let centerX = 0;
    let centerY = 0;
    const maxDist = 44;

    const reset = () => {
      activePointerId = null;
      this.input.joyActive = false;
      this.input.joyX = 0;
      this.input.joyZ = 0;
      knob.style.transform = 'translate(0px, 0px)';
      base.classList.remove('active');
    };

    zone.addEventListener('pointerdown', (e) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      const rect = base.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      base.classList.add('active');
      updateMove(e.clientX, e.clientY);
    });

    const updateMove = (cx: number, cy: number) => {
      let dx = cx - centerX;
      let dy = cy - centerY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.input.joyActive = true;
      this.input.joyX = dx / maxDist;
      this.input.joyZ = dy / maxDist;
    };

    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      updateMove(e.clientX, e.clientY);
    });

    zone.addEventListener('pointerup', (e) => {
      if (e.pointerId === activePointerId) reset();
    });
    zone.addEventListener('pointercancel', (e) => {
      if (e.pointerId === activePointerId) reset();
    });
  }

  showToast(message: string, variant: 'info' | 'warn' | 'pickup' = 'info'): void {
    this.toastEl.textContent = message;
    this.toastEl.className = `toast toast-${variant}`;
    window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, variant === 'warn' ? 2600 : 1250);
  }

  showLevelUpChoices(choices: UpgradeChoice[]): void {
    this.upgradeCardsEl.innerHTML = '';
    choices.forEach((choice, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      card.style.setProperty('--accent', choice.accent);
      card.innerHTML = `
        <div class="uc-head">
          <span class="uc-icon">${choice.icon}</span>
          <span class="uc-tag">${choice.tag}</span>
          <span class="uc-lv">LV.${choice.currentLevel} → ${Math.min(choice.maxLevel, choice.currentLevel + 1)}</span>
        </div>
        <h3>${choice.name}</h3>
        <p>${choice.description}</p>
        <div class="uc-foot">
          <span class="uc-effect">${choice.effectText}</span>
          <kbd>${idx + 1}</kbd>
        </div>
      `;
      card.addEventListener('click', () => this.callbacks.onPickUpgrade(choice.id));
      this.upgradeCardsEl.appendChild(card);
    });
  }

  render(snap: HudSnapshot): void {
    this.titleOverlay.classList.toggle('hidden', snap.phase !== 'title');
    this.hudOverlay.classList.toggle('hidden', snap.phase === 'title');
    this.pauseOverlay.classList.toggle('hidden', snap.phase !== 'paused');
    this.levelUpOverlay.classList.toggle('hidden', snap.phase !== 'levelup');
    this.gameOverOverlay.classList.toggle('hidden', snap.phase !== 'gameover');

    this.scoreEl.textContent = snap.score.toLocaleString('en-US');
    this.highScoreEl.textContent = snap.highScore.toLocaleString('en-US');
    this.waveEl.textContent = `WAVE ${snap.wave}`;
    this.diffEl.textContent = `D ${snap.difficulty.toFixed(2)}`;
    this.levelEl.textContent = `LV.${snap.level}`;
    this.fpsEl.textContent = `${Math.round(snap.fps)} FPS`;

    const hpPct = Math.max(0, Math.min(100, (snap.hp / Math.max(1, snap.maxHp)) * 100));
    this.hpFill.style.width = `${hpPct}%`;
    this.hpText.textContent = `${Math.ceil(snap.hp)}/${snap.maxHp}`;

    const shPct = Math.max(0, Math.min(100, (snap.shield / Math.max(1, snap.maxShield)) * 100));
    this.shieldFill.style.width = `${shPct}%`;
    this.shieldText.textContent = `${Math.ceil(snap.shield)}/${snap.maxShield}`;

    const xpPct = Math.max(0, Math.min(100, (snap.xp / Math.max(1, snap.xpToNext)) * 100));
    this.xpFill.style.width = `${xpPct}%`;

    this.muteBtnEl.textContent = snap.muted ? '🔇' : '🔊';
    this.pauseBtnEl.textContent = snap.phase === 'paused' ? '▶' : '⏸';

    if (snap.combo >= 3) {
      this.comboEl.classList.remove('hidden');
      this.comboEl.textContent = `${snap.combo} 连击`;
    } else {
      this.comboEl.classList.add('hidden');
    }

    // Bombs
    this.bombBtnEl.disabled = snap.bombs <= 0;
    let bombHtml = '';
    for (let i = 0; i < snap.maxBombs; i++) {
      bombHtml += `<span class="bomb-dot ${i < snap.bombs ? 'ready' : ''}"></span>`;
    }
    this.bombIconsEl.innerHTML = bombHtml;

    // Active upgrade level chips
    const chips: string[] = [];
    for (const b of UPGRADE_BADGES) {
      const lv = snap.upgrades[b.id];
      if (lv > 0) {
        chips.push(`<span class="u-chip"><i>${b.icon}</i>${b.short} <b>${lv}</b></span>`);
      }
    }
    this.upgradeBarEl.innerHTML = chips.join('');

    // Boss bar
    if (snap.boss.active) {
      this.bossBarWrap.classList.remove('hidden');
      this.bossBarWrap.classList.toggle('is-elite', snap.boss.isElite);
      this.bossNameEl.textContent = snap.boss.name;
      const pct = Math.max(0, Math.min(100, (snap.boss.hp / Math.max(1, snap.boss.maxHp)) * 100));
      this.bossHpFill.style.width = `${pct}%`;
    } else {
      this.bossBarWrap.classList.add('hidden');
    }

    if (snap.phase === 'gameover') {
      this.finalScoreEl.textContent = snap.score.toLocaleString('en-US');
      this.finalHighEl.textContent = snap.highScore.toLocaleString('en-US');
      this.finalWaveEl.textContent = String(snap.wave);
      this.finalKillsEl.textContent = String(snap.kills);
      this.finalLevelEl.textContent = String(snap.level);
      const mins = Math.floor(snap.elapsedSeconds / 60);
      const secs = Math.floor(snap.elapsedSeconds % 60);
      this.finalTimeEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
  }
}
