class HairMakeoverScene extends Phaser.Scene {
  constructor() {
    super('HairMakeoverScene');
  }

  create() {
    // Matches Ref #4 (Blue Hair on Aria) and Ref #5 (Orange Hair on Luna/Diana)
    window.SalonUI.addBackground(this, 'bg_hair_studio');

    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'HairSalonScene',
      showSound: false,
      showHome: true
    });

    // Ensure straight long style showcase if coming fresh, while preserving user's choice if already picked
    if (!window.GameState.completed.hairMakeover && window.GameState.characterId === 'aria') {
      window.GameState.hairStyleId = 'long_straight';
      window.GameState.setHairColor('#A8C8FF');
    }

    const ch = window.GameState.getCharacter();
    this.bubble = window.SalonUI.createSpeechBubble(
      this, 315, 130, 490, 96,
      'Pick something gorgeous... that makes your jaw drop.',
      null
    );

    // 4 Model switcher buttons with clear live faces & labels on left edge
    this.charRings = [];
    window.SALON_DATA.CHARACTERS.forEach((c, idx) => {
      const cy = 238 + idx * 102;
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
          hairShadowHex: window.GameState.hairShadowHex
        });
        this.bubble.setText(c.bubbleQuote || 'Pick something gorgeous!');
        this.refreshHighlightRings();
        this.rebuildStyleCards();
      });
    });

    // Large Female Character Portrait (Ref #4 & #5)
    this.portrait = window.CharacterRenderer.createPortrait(this, 370, 520, {
      characterId: ch.id,
      hairStyleId: window.GameState.hairStyleId,
      hairColorHex: window.GameState.hairColorHex,
      hairHighlightHex: window.GameState.hairHighlightHex,
      hairShadowHex: window.GameState.hairShadowHex,
      forceOutfit: 'spa_robe',
      scale: 1.18
    });

    // All 10 Circular Hair Color Selection Buttons in two crisp rows (Ref #4 & #5)
    this.swatchRings = [];
    window.SALON_DATA.HAIR_COLORS.forEach((col, i) => {
      const row = Math.floor(i / 5);
      const colIdx = i % 5;
      const sx = 152 + colIdx * 104;
      const sy = 790 + row * 74;
      const sw = this.add.circle(sx, sy, 28, parseInt(col.hex.replace('#', ''), 16))
        .setStrokeStyle(4, 0xffffff)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });

      const ring = this.add.graphics().setDepth(19);
      this.swatchRings.push({ ring, sx, sy, hex: col.hex });

      sw.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.setHairColor(col.hex);
        this.portrait.refresh({
          hairColorHex: window.GameState.hairColorHex,
          hairHighlightHex: window.GameState.hairHighlightHex,
          hairShadowHex: window.GameState.hairShadowHex
        });
        window.SalonUI.spawnSparkles(this, 370, 420, 8);
        this.refreshHighlightRings();
        this.rebuildStyleCards();
      });
    });

    // Bottom Hairstyle Preview Cards Container (Ref #4 & #5)
    this.styleCardsCont = this.add.container(0, 0).setDepth(20);
    this.featuredStyles = ['long_straight', 'twin_braids', 'bouncy_curls', 'princess_waves'];
    this.rebuildStyleCards();
    this.refreshHighlightRings();

    // Link pill to all 12 hairstyles grid
    window.SalonUI.createGlossyButton(this, 636, 985, 118, 128, 'MORE\nSTYLES', {
      fontSize: '18px',
      fillTop: 0xb77cff,
      fillBottom: 0x7b3fe4
    }, () => {
      this.scene.start('HairstyleGridScene');
    }).setDepth(22);

    // Bottom Confirm & Randomize Buttons with icons embedded so they scale smoothly (Ref #4 & #5)
    window.SalonUI.createGlossyButton(this, 210, 1170, 265, 86, '', {
      fillTop: 0xd7dce4,
      fillBottom: 0x9aa2b2,
      centerIconKey: 'ic_check',
      centerIconSize: 54
    }, () => {
      window.GameState.completed.hairMakeover = true;
      window.GameState.save();
      window.SalonAudio.playComplete();
      this.scene.start('HairstyleGridScene');
    });

    window.SalonUI.createGlossyButton(this, 510, 1170, 265, 86, '', {
      fillTop: 0x6dd5fa,
      fillBottom: 0x2980b9,
      centerIconKey: 'ic_randomize',
      centerIconSize: 54
    }, () => {
      window.SalonAudio.playSparkle();
      const randCol = Phaser.Utils.Array.GetRandom(window.SALON_DATA.HAIR_COLORS);
      const randSty = Phaser.Utils.Array.GetRandom(window.SALON_DATA.HAIR_STYLES);
      window.GameState.hairStyleId = randSty.id;
      window.GameState.setHairColor(randCol.hex);
      this.portrait.refresh({
        hairStyleId: randSty.id,
        hairColorHex: window.GameState.hairColorHex,
        hairHighlightHex: window.GameState.hairHighlightHex,
        hairShadowHex: window.GameState.hairShadowHex
      });
      window.SalonUI.spawnSparkles(this, 370, 440, 12);
      this.refreshHighlightRings();
      this.rebuildStyleCards();
    });
  }

  refreshHighlightRings() {
    if (this.charRings) {
      this.charRings.forEach(item => {
        item.ring.clear();
        if (item.id === window.GameState.characterId) {
          item.ring.lineStyle(5, 0xffe066, 1);
          item.ring.strokeCircle(64, item.cy, 36);
        }
      });
    }
    this.swatchRings.forEach(item => {
      item.ring.clear();
      if (item.hex.toLowerCase() === window.GameState.hairColorHex.toLowerCase()) {
        item.ring.lineStyle(5, 0xff4da6, 1);
        item.ring.strokeCircle(item.sx, item.sy, 35);
      }
    });
  }

  rebuildStyleCards() {
    this.styleCardsCont.removeAll(true);
    this.featuredStyles.forEach((styleId, idx) => {
      const cx = 105 + idx * 145;
      const cy = 985;
      const isSel = window.GameState.hairStyleId === styleId;

      const card = this.add.container(cx, cy);
      const bg = this.add.graphics();
      bg.fillStyle(0xffffff, 0.94);
      bg.fillRoundedRect(-60, -68, 120, 136, 22);
      bg.lineStyle(isSel ? 5 : 3, isSel ? 0xff4da6 : 0xffb3d9, 1);
      bg.strokeRoundedRect(-60, -68, 120, 136, 22);
      card.add(bg);

      const mini = window.CharacterRenderer.createPortrait(this, 0, -6, {
        characterId: window.GameState.characterId,
        hairStyleId: styleId,
        hairColorHex: window.GameState.hairColorHex,
        hairHighlightHex: window.GameState.hairHighlightHex,
        hairShadowHex: window.GameState.hairShadowHex,
        forceOutfit: 'spa_robe',
        animate: false,
        scale: 0.25
      });
      card.add(mini);

      const styleMeta = window.SALON_DATA.HAIR_STYLES.find(s => s.id === styleId);
      const lbl = this.add.text(0, 52, styleMeta ? styleMeta.name.split(' ')[1] || styleMeta.name : '', {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#5C1E4B'
      }).setOrigin(0.5);
      card.add(lbl);

      card.setSize(120, 136).setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.hairStyleId = styleId;
        window.GameState.save();
        this.portrait.refresh({ hairStyleId: styleId });
        window.SalonUI.spawnSparkles(this, 370, 440, 8);
        this.rebuildStyleCards();
      });

      this.styleCardsCont.add(card);
    });
  }
}
