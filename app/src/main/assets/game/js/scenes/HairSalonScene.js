class HairSalonScene extends Phaser.Scene {
  constructor() {
    super('HairSalonScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_hair_studio');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'FacialTreatmentScene',
      showSound: true,
      skipScene: 'HairMakeoverScene'
    });

    const ch = window.GameState.getCharacter();
    this.bubble = window.SalonUI.createSpeechBubble(
      this, 340, 168, 560, 96,
      'Step 1: Drag the Shower Sprayer over the hair to wash!',
      `${ch.id}_avatar`
    );

    this.portrait = window.CharacterRenderer.createPortrait(this, 360, 560, {
      characterId: ch.id,
      towelMode: false,
      forceOutfit: 'spa_robe',
      scale: 1.08
    });

    this.fxLayer = this.add.graphics().setDepth(15);

    const pbBg = this.add.graphics();
    pbBg.fillStyle(0xffffff, 0.92);
    pbBg.fillRoundedRect(140, 240, 440, 22, 11);
    pbBg.lineStyle(2.5, 0xb77cff, 0.85);
    pbBg.strokeRoundedRect(140, 240, 440, 22, 11);
    this.pbFill = this.add.graphics();
    this.pctLabel = this.add.text(360, 278, 'Hair Salon: 0%', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#5C1E4B'
    }).setOrigin(0.5);

    this.stage = 0; // 0: Wash, 1: Dry, 2: Cut, 3: Color, 4: Style/Curl
    this.points = 0;

    // Color quick-picker bar shown during step 3
    this.colorBar = this.add.container(360, 935).setDepth(30).setVisible(false);
    const barBg = this.add.graphics();
    barBg.fillStyle(0x461243, 0.88);
    barBg.fillRoundedRect(-275, -56, 550, 100, 30);
    barBg.lineStyle(3, 0xff92c8, 0.9);
    barBg.strokeRoundedRect(-275, -56, 550, 100, 30);
    this.colorBar.add(barBg);
    this.colorBar.add(this.add.text(0, -38, 'Tap a hair dye color, then brush!', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#FFE6F4'
    }).setOrigin(0.5));
    this.dyeRings = [];
    window.SALON_DATA.HAIR_COLORS.slice(0, 6).forEach((col, i) => {
      const cx = -205 + i * 82;
      const ring = this.add.graphics();
      this.dyeRings.push({ ring, cx, hex: col.hex });
      this.colorBar.add(ring);

      const sw = this.add.circle(cx, 6, 26, parseInt(col.hex.replace('#', ''), 16))
        .setStrokeStyle(3.5, 0xffffff)
        .setInteractive({ useHandCursor: true });
      sw.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.setHairColor(col.hex);
        this.portrait.refresh({
          hairColorHex: window.GameState.hairColorHex,
          hairHighlightHex: window.GameState.hairHighlightHex,
          hairShadowHex: window.GameState.hairShadowHex
        });
        this.refreshDyeRings();
      });
      this.colorBar.add(sw);
    });
    this.refreshDyeRings();

    // Bottom tray
    const tray = this.add.graphics();
    tray.fillStyle(0xffffff, 0.95);
    tray.fillRoundedRect(24, 1040, 672, 190, 36);
    tray.lineStyle(4, 0xff92c8, 1);
    tray.strokeRoundedRect(24, 1040, 672, 190, 36);

    const tools = [
      { key: 'tool_shower_head', label: 'Wash', x: 96, idx: 0 },
      { key: 'tool_dryer', label: 'Dry', x: 228, idx: 1 },
      { key: 'tool_scissors', label: 'Trim', x: 360, idx: 2 },
      { key: 'tool_dye_brush', label: 'Color', x: 492, idx: 3 },
      { key: 'tool_curler', label: 'Style', x: 624, idx: 4 }
    ];

    this.toolSprites = [];
    tools.forEach(t => {
      const slot = this.add.graphics();
      slot.fillStyle(0xf5e8ff, 1);
      slot.fillCircle(t.x, 1118, 48);
      this.add.text(t.x, 1192, t.label, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#5C1E4B'
      }).setOrigin(0.5);

      const spr = this.add.image(t.x, 1118, t.key)
        .setDisplaySize(90, 90)
        .setDepth(25)
        .setInteractive({ draggable: true, useHandCursor: true });
      spr.homeX = t.x;
      spr.homeY = 1118;
      spr.stageIdx = t.idx;
      this.input.setDraggable(spr);
      this.toolSprites.push(spr);
    });

    this.ringG = this.add.graphics().setDepth(20);
    this.updateStageUI();

    this.input.on('dragstart', (p, obj) => {
      if (obj.stageIdx !== this.stage && this.stage < 5) {
        const names = ['Shower', 'Dryer', 'Scissors', 'Dye Brush', 'Curler'];
        window.SalonAudio.playClick();
        window.SalonUI.showToast(this, `Use the glowing ${names[this.stage]} next!`, 315);
      }
    });

    this.input.on('drag', (p, obj, dx, dy) => {
      if (obj.stageIdx !== this.stage) return;
      obj.x = dx;
      obj.y = dy;
      if (dx > 180 && dx < 540 && dy > 320 && dy < 760) {
        this.applyHairTool(dx, dy);
      }
    });

    this.input.on('dragend', (p, obj) => {
      this.tweens.add({ targets: obj, x: obj.homeX, y: obj.homeY, duration: 220, ease: 'Back.easeOut' });
    });

    this.nextBtn = window.SalonUI.createGlossyButton(this, 360, 948, 370, 78, 'NEXT: HAIR MAKEOVER', {
      fontSize: '25px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.hairSalon = true;
      window.GameState.save();
      if (window.SalonAds) {
        window.SalonAds.showInterstitial(() => this.scene.start('HairMakeoverScene'));
      } else {
        this.scene.start('HairMakeoverScene');
      }
    }).setVisible(false).setDepth(35);
  }

  applyHairTool(x, y) {
    if (this.stage === 0) {
      this.fxLayer.fillStyle(0xffffff, 0.72);
      this.fxLayer.fillCircle(x + Phaser.Math.Between(-20, 20), y + Phaser.Math.Between(-20, 20), Phaser.Math.Between(14, 26));
      if (this.points % 3 === 0) window.SalonUI.spawnBubblePop(this, x, y, 0xffffff, 3);
      window.SalonAudio.playBubble();
      this.points++;
      this.setProgress(Math.min(20, this.points));
      if (this.points >= 20) {
        this.fxLayer.clear();
        this.advance(1);
      }
    } else if (this.stage === 1) {
      // Soft animated warm air breeze lines instead of covering face
      this.fxLayer.lineStyle(3.5, 0xfff1c2, 0.7);
      const bx = x + Phaser.Math.Between(-25, 25);
      const by = y + Phaser.Math.Between(-20, 20);
      this.fxLayer.lineBetween(bx - 16, by, bx + 20, by + 6);
      if (this.points % 4 === 0) this.fxLayer.clear();
      window.SalonAudio.playBrush();
      this.points++;
      this.setProgress(20 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.fxLayer.clear();
        this.advance(2);
      }
    } else if (this.stage === 2) {
      window.SalonAudio.playClick();
      if (this.points % 4 === 0) window.SalonUI.spawnSparkles(this, x, y, 3);
      this.points++;
      this.setProgress(40 + Math.min(20, this.points));
      if (this.points >= 20) {
        window.GameState.hairStyleId = 'fluffy_lob';
        this.portrait.refresh({ hairStyleId: 'fluffy_lob' });
        this.advance(3);
      }
    } else if (this.stage === 3) {
      this.fxLayer.fillStyle(parseInt(window.GameState.hairColorHex.replace('#', ''), 16), 0.35);
      this.fxLayer.fillCircle(x, y, 18);
      window.SalonAudio.playBrush();
      this.points++;
      this.setProgress(60 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.fxLayer.clear();
        this.colorBar.setVisible(false);
        this.advance(4);
      }
    } else if (this.stage === 4) {
      window.SalonAudio.playBrush();
      if (this.points % 5 === 0) window.SalonUI.spawnSparkles(this, x, y, 4);
      this.points++;
      this.setProgress(80 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.stage = 5;
        window.GameState.hairStyleId = 'princess_waves';
        this.portrait.refresh({ hairStyleId: 'princess_waves' });
        window.SalonAudio.playComplete();
        window.SalonUI.spawnSparkles(this, 360, 520, 20);
        this.bubble.setText('Silky, voluminous hair! Now pick your dream shade & style!');
        this.ringG.clear();
        this.nextBtn.setVisible(true);
      }
    }
  }

  advance(next) {
    this.stage = next;
    this.points = 0;
    window.SalonAudio.playSparkle();
    this.colorBar.setVisible(next === 3);
    this.updateStageUI();
  }

  refreshDyeRings() {
    if (!this.dyeRings) return;
    this.dyeRings.forEach(item => {
      item.ring.clear();
      if (item.hex.toLowerCase() === window.GameState.hairColorHex.toLowerCase()) {
        item.ring.lineStyle(4.5, 0xffe066, 1);
        item.ring.strokeCircle(item.cx, 6, 32);
      }
    });
  }

  setProgress(pct) {
    this.pbFill.clear();
    this.pbFill.fillStyle(0xb77cff, 1);
    this.pbFill.fillRoundedRect(144, 244, Math.max(16, 432 * (pct / 100)), 14, 7);
    if (this.pctLabel) this.pctLabel.setText(`Hair Salon: ${pct}%`);
  }

  updateStageUI() {
    const msgs = [
      'Step 1: Wash hair with the Shower Sprayer!',
      'Step 2: Blow-dry hair for a silky bounce!',
      'Step 3: Trim the ends with the Salon Scissors!',
      'Step 4: Pick a swatch & brush on glossy Hair Color!',
      'Step 5: Curl & style with the Ceramic Wand!'
    ];
    if (msgs[this.stage]) this.bubble.setText(msgs[this.stage]);
    this.ringG.clear();
    if (this.ringTween) {
      this.ringTween.stop();
      this.ringTween = null;
    }
    this.ringG.setAlpha(1);
    const spr = this.toolSprites[this.stage];
    if (spr) {
      this.ringG.lineStyle(5, 0xffe066, 1);
      this.ringG.strokeCircle(spr.homeX, spr.homeY, 54);
      this.ringTween = this.tweens.add({
        targets: this.ringG,
        alpha: { from: 0.45, to: 1 },
        duration: 550,
        yoyo: true,
        repeat: -1
      });
    }
  }
}
