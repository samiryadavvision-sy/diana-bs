class SplashScene extends Phaser.Scene {
  constructor() {
    super('SplashScene');
  }

  preload() {
    const w = 720, h = 1280;
    const g = this.add.graphics();
    // Canvas-safe smooth vertical gradient using horizontal bands
    const bands = 24;
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      const r = Math.round(0x28 + (0x8b - 0x28) * t);
      const gr = Math.round(0x08 + (0x22 - 0x08) * t);
      const b = Math.round(0x2b + (0x68 - 0x2b) * t);
      g.fillStyle((r << 16) | (gr << 8) | b, 1);
      g.fillRect(0, Math.floor((h / bands) * i), w, Math.ceil(h / bands) + 1);
    }

    this.add.text(w / 2, h / 2 - 90, 'DIANA', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#FFE066',
      stroke: '#64124A',
      strokeThickness: 10
    }).setOrigin(0.5);

    this.add.text(w / 2, h / 2 - 22, 'DIY BEAUTY SALON', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#FFB8E0',
      stroke: '#460B35',
      strokeThickness: 6
    }).setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0x461038, 1);
    barBg.fillRoundedRect(160, h / 2 + 50, 400, 28, 14);
    barBg.lineStyle(3, 0xff92c8, 1);
    barBg.strokeRoundedRect(160, h / 2 + 50, 400, 28, 14);

    const barFill = this.add.graphics();
    this.load.on('progress', (val) => {
      barFill.clear();
      barFill.fillStyle(0xff5ca8, 1);
      barFill.fillRoundedRect(166, h / 2 + 56, Math.max(16, 388 * val), 16, 8);
    });
    this.load.on('loaderror', (fileObj) => {
      console.error('Asset failed to load:', fileObj && fileObj.key, fileObj && fileObj.src);
    });

    // Backgrounds (rasterized at 360x640 and displayed at 720x1280 to save 4x renderer RAM)
    this.load.svg('bg_main_menu', 'assets/images/backgrounds/bg_main_menu.svg', { width: 360, height: 640 });
    this.load.svg('bg_spa_room', 'assets/images/backgrounds/bg_spa_room.svg', { width: 360, height: 640 });
    this.load.svg('bg_salon_vanity', 'assets/images/backgrounds/bg_salon_vanity.svg', { width: 360, height: 640 });
    this.load.svg('bg_hair_studio', 'assets/images/backgrounds/bg_hair_studio.svg', { width: 360, height: 640 });
    this.load.svg('bg_grid_purple', 'assets/images/backgrounds/bg_grid_purple.svg', { width: 360, height: 640 });

    // Spa Tools
    ['tool_cleanser', 'tool_sponge', 'tool_extractor', 'tool_cream_jar', 'tool_mask_brush',
     'tool_shower_head', 'tool_dryer', 'tool_scissors', 'tool_dye_brush', 'tool_curler'].forEach(k => {
      this.load.svg(k, `assets/images/spa_tools/${k}.svg`, { width: 112, height: 112 });
    });

    // Makeup
    ['mk_foundation', 'mk_eyeshadow', 'mk_eyeliner', 'mk_mascara', 'mk_blush', 'mk_lipstick'].forEach(k => {
      this.load.svg(k, `assets/images/makeup/${k}.svg`, { width: 96, height: 96 });
    });

    // Outfits
    ['dress_princess', 'dress_sparkle', 'dress_cocktail', 'dress_lavender', 'tiara_gold',
     'necklace_pearl', 'earrings_gem', 'shoes_heels'].forEach(k => {
      this.load.svg(k, `assets/images/outfits/${k}.svg`, { width: 96, height: 96 });
    });

    // Icons
    ['ic_home', 'ic_sound_on', 'ic_sound_off', 'ic_settings', 'ic_back', 'ic_check',
     'ic_randomize', 'ic_skip', 'ic_play', 'ic_sparkle', 'ic_crown', 'ic_star'].forEach(k => {
      this.load.svg(k, `assets/images/icons/${k}.svg`, { width: 80, height: 80 });
    });

    // Characters
    ['diana', 'aria', 'luna', 'maya'].forEach(c => {
      this.load.svg(`${c}_avatar`, `assets/images/characters/${c}_avatar.svg`, { width: 96, height: 96 });
    });
  }

  create() {
    if (window.__hideBootSplash) window.__hideBootSplash();
    window.SalonAudio.init(this);
    this.time.delayedCall(260, () => {
      this.scene.start('MainMenuScene');
    });
  }
}
