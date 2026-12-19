window.SalonAudio = {
  ctx: null,
  buffers: {},
  loading: {},
  bgmSource: null,
  bgmGain: null,
  unlocked: false,
  gestureBound: false,
  lastBrushMs: 0,

  init(scene) {
    this.scene = scene;
    if (!this.gestureBound) {
      this.gestureBound = true;
      const onGesture = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', onGesture, { passive: true });
      window.addEventListener('touchstart', onGesture, { passive: true });
    }
  },

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch (e) {}
      }
    }
    return this.ctx;
  },

  _preloadAll() {
    if (this.preloaded) return;
    this.preloaded = true;
    // Lazy-load SFX on first use to avoid decodeAudioData spikes; only warm BGM here.
    this._loadBuffer('assets/audio/music/salon_theme.wav');
  },

  _loadBuffer(path) {
    if (this.buffers[path] || this.loading[path]) return this.loading[path] || Promise.resolve(this.buffers[path]);
    const ctx = this._ensureContext();
    if (!ctx) return Promise.resolve(null);

    const prom = fetch(path)
      .then(res => res.arrayBuffer())
      .then(arr => ctx.decodeAudioData(arr))
      .then(decoded => {
        this.buffers[path] = decoded;
        return decoded;
      })
      .catch(() => null);
    this.loading[path] = prom;
    return prom;
  },

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        this._preloadAll();
        this.syncMusic();
      }).catch(() => {});
    } else if (!this.unlocked) {
      this._preloadAll();
      this.syncMusic();
    }
    this.unlocked = true;
  },

  syncMusic() {
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const shouldPlay = window.GameState.soundEnabled && window.GameState.musicEnabled;
    if (shouldPlay) {
      if (this.bgmSource) return;
      const path = 'assets/audio/music/salon_theme.wav';
      const startBuf = (buf) => {
        if (!buf || this.bgmSource || !window.GameState.soundEnabled || !window.GameState.musicEnabled) return;
        try {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const gain = ctx.createGain();
          gain.gain.value = 0.28;
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(0);
          this.bgmSource = src;
          this.bgmGain = gain;
        } catch (e) {}
      };
      if (this.buffers[path]) {
        startBuf(this.buffers[path]);
      } else {
        this._loadBuffer(path).then(startBuf);
      }
    } else {
      this.pauseAll();
    }
  },

  pauseAll() {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop(0);
        this.bgmSource.disconnect();
      } catch (e) {}
      if (this.bgmGain) {
        try { this.bgmGain.disconnect(); } catch (e) {}
      }
      this.bgmSource = null;
      this.bgmGain = null;
    }
  },

  toggleSound() {
    window.GameState.soundEnabled = !window.GameState.soundEnabled;
    window.GameState.save();
    this.unlock();
    this.syncMusic();
    if (window.GameState.soundEnabled) this.playClick();
    return window.GameState.soundEnabled;
  },

  toggleMusic() {
    window.GameState.musicEnabled = !window.GameState.musicEnabled;
    window.GameState.save();
    this.unlock();
    this.syncMusic();
    return window.GameState.musicEnabled;
  },

  _playBuffer(path, vol) {
    if (!window.GameState.soundEnabled) return false;
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    const buf = this.buffers[path];
    if (!buf) {
      this._loadBuffer(path);
      return false;
    }
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.onended = () => {
        try {
          src.disconnect();
          gain.disconnect();
        } catch (e) {}
      };
      src.start(0);
      return true;
    } catch (e) {
      return false;
    }
  },

  _synthTone(freqStart, freqEnd, duration, type, gainVal) {
    if (!window.GameState.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      gain.gain.setValueAtTime(gainVal || 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  },

  playClick() {
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/click.wav', 0.45)) {
      this._synthTone(740, 520, 0.07, 'sine', 0.10);
    }
  },

  playPop() {
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/pop.wav', 0.55)) {
      this._synthTone(320, 840, 0.09, 'triangle', 0.14);
    }
  },

  playBubble() {
    const now = Date.now();
    if (now - this.lastBrushMs < 160) return;
    this.lastBrushMs = now;
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/bubble.wav', 0.35)) {
      this._synthTone(520, 740, 0.08, 'sine', 0.08);
    }
  },

  playBrush() {
    const now = Date.now();
    if (now - this.lastBrushMs < 180) return;
    this.lastBrushMs = now;
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/brush.wav', 0.35)) {
      this._synthTone(400, 480, 0.09, 'sine', 0.06);
    }
  },

  playSparkle() {
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/sparkle.wav', 0.5)) {
      this._synthTone(880, 1480, 0.22, 'sine', 0.10);
    }
  },

  playComplete() {
    this.unlock();
    if (!this._playBuffer('assets/audio/sound_effects/complete.wav', 0.6)) {
      this._synthTone(523, 1046, 0.35, 'triangle', 0.12);
    }
  }
};
