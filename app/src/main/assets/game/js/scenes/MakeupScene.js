class MakeupScene extends Phaser.Scene {
  constructor() {
    super('MakeupScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_salon_vanity');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'HairstyleGridScene',
      showSound: true,
      title: 'MAKEUP STUDIO'
    });

    const ch = window.GameState.getCharacter();
    this.portrait = window.CharacterRenderer.createPortrait(this, 390, 480, {
      characterId: ch.id,
      hairStyleId: window.GameState.hairStyleId,
      hairColorHex: window.GameState.hairColorHex,
      hairHighlightHex: window.GameState.hairHighlightHex,
      hairShadowHex: window.GameState.hairShadowHex,
      makeup: window.GameState.makeup,
      scale: 1.28
    });

    // 4-model switcher with live clear faces on left side
    this.charRings = [];
    window.SALON_DATA.CHARACTERS.forEach((c, idx) => {
      const cy = 220 + idx * 104;
      const ring = this.add.graphics().setDepth(18);
      this.charRings.push({ ring, id: c.id, cy });

      const btn = this.add.container(64, cy).setDepth(19);
      const circleBg = this.add.graphics();
      circleBg.fillStyle(0xfff1f8, 1);
      circleBg.fillCircle(0, 0, 30);
      circleBg.lineStyle(3, 0xffffff, 0.95);
      circleBg.strokeCircle(0, 0, 30);
      btn.add(circleBg);

      const cm = window.SALON_DATA.HAIR_COLORS.find(x => x.hex.toLowerCase() === c.defaultHairColor.toLowerCase());
      const mini = window.CharacterRenderer.createPortrait(this, 0, 5, {
        characterId: c.id,
        hairStyleId: c.defaultHairStyle,
        hairColorHex: c.defaultHairColor,
        hairHighlightHex: cm ? cm.highlight : '#FFFFFF',
        hairShadowHex: cm ? cm.shadow : '#3A1E3D',
        forceOutfit: 'spa_robe',
        animate: false,
        scale: 0.165
      });
      btn.add(mini);

      btn.add(this.add.text(0, 41, c.name, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#5C1E4B',
        strokeThickness: 3
      }).setOrigin(0.5));

      btn.setSize(76, 90).setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.selectCharacter(c.id);
        this.portrait.refresh({
          characterId: c.id,
          hairStyleId: window.GameState.hairStyleId,
          hairColorHex: window.GameState.hairColorHex,
          hairHighlightHex: window.GameState.hairHighlightHex,
          hairShadowHex: window.GameState.hairShadowHex,
          makeup: window.GameState.makeup
        });
        this.refreshCharRings();
        window.SalonUI.spawnSparkles(this, 390, 440, 8);
      });
    });
    this.refreshCharRings = () => {
      this.charRings.forEach(item => {
        item.ring.clear();
        if (item.id === window.GameState.characterId) {
          item.ring.lineStyle(5, 0xffe066, 1);
          item.ring.strokeCircle(64, item.cy, 36);
        }
      });
    };
    this.refreshCharRings();

    this.categories = [
      { key: 'foundation', label: 'Base', icon: 'mk_foundation' },
      { key: 'eyeshadow', label: 'Shadow', icon: 'mk_eyeshadow' },
      { key: 'eyeliner', label: 'Liner', icon: 'mk_eyeliner' },
      { key: 'mascara', label: 'Lash', icon: 'mk_mascara' },
      { key: 'blush', label: 'Blush', icon: 'mk_blush' },
      { key: 'lipstick', label: 'Lips', icon: 'mk_lipstick' }
    ];
    this.activeCat = 'eyeshadow';

    // Category tabs
    const tabBg = this.add.graphics();
    tabBg.fillStyle(0x461243, 0.9);
    tabBg.fillRoundedRect(24, 835, 672, 112, 28);
    tabBg.lineStyle(3, 0xff92c8, 0.9);
    tabBg.strokeRoundedRect(24, 835, 672, 112, 28);

    this.tabRings = [];
    this.categories.forEach((cat, idx) => {
      const tx = 80 + idx * 112;
      const ty = 890;
      const ring = this.add.graphics();
      this.tabRings.push({ ring, key: cat.key, tx, ty });

      this.add.image(tx, ty - 10, cat.icon).setDisplaySize(54, 54);
      this.add.text(tx, ty + 32, cat.label, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#FFFFFF'
      }).setOrigin(0.5);

      const hit = this.add.rectangle(tx, ty, 98, 94, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        window.SalonAudio.playClick();
        this.activeCat = cat.key;
        this.renderOptions();
      });
    });

    this.optionsCont = this.add.container(0, 0);

    // Next: Dress Up
    window.SalonUI.createGlossyButton(this, 360, 1175, 420, 82, 'NEXT: DRESS UP', {
      iconKey: 'ic_sparkle',
      fontSize: '28px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.makeup = true;
      window.GameState.save();
      window.SalonAudio.playComplete();
      this.scene.start('DressUpScene');
    });

    this.renderOptions();
  }

  renderOptions() {
    this.tabRings.forEach(t => {
      t.ring.clear();
      if (t.key === this.activeCat) {
        t.ring.fillStyle(0xff4da6, 0.55);
        t.ring.fillRoundedRect(t.tx - 46, t.ty - 44, 92, 88, 20);
        t.ring.lineStyle(3, 0xffe066, 1);
        t.ring.strokeRoundedRect(t.tx - 46, t.ty - 44, 92, 88, 20);
      }
    });

    this.optionsCont.removeAll(true);
    const items = window.SALON_DATA.MAKEUP[this.activeCat] || [];
    const spacing = Math.min(132, 620 / items.length);
    const startX = 360 - ((items.length - 1) * spacing) / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.94);
    panel.fillRoundedRect(24, 965, 672, 145, 28);
    panel.lineStyle(3, 0xffa6d5, 1);
    panel.strokeRoundedRect(24, 965, 672, 145, 28);
    this.optionsCont.add(panel);

    items.forEach((opt, i) => {
      const ox = startX + i * spacing;
      const oy = 1038;
      const isSel = window.GameState.makeup[this.activeCat] === opt.id;

      const c = this.add.container(ox, oy);
      const colInt = opt.color ? parseInt(opt.color.replace('#', ''), 16) : (opt.level ? 0x2d1b42 : 0xe9dce6);
      const circ = this.add.circle(0, -14, 34, colInt).setStrokeStyle(isSel ? 5 : 3, isSel ? 0xff4da6 : 0xffffff);
      c.add(circ);

      if (opt.id === 'none') {
        c.add(this.add.text(0, -14, 'OFF', { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#5C1E4B' }).setOrigin(0.5));
      }

      c.add(this.add.text(0, 38, opt.name, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#5C1E4B'
      }).setOrigin(0.5));

      c.setSize(108, 120).setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.makeup[this.activeCat] = opt.id;
        window.GameState.save();
        this.portrait.refresh({ makeup: window.GameState.makeup });
        window.SalonUI.spawnSparkles(this, 360, 470, 8);
        this.renderOptions();
      });

      this.optionsCont.add(c);
    });
  }
}
