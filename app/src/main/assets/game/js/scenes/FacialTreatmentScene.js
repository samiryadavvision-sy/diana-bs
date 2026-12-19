class FacialTreatmentScene extends Phaser.Scene {
  constructor() {
    super('FacialTreatmentScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_salon_vanity');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'HomeSpaBackScene',
      showSound: true,
      skipScene: 'HairSalonScene'
    });

    const ch = window.GameState.getCharacter();
    this.bubble = window.SalonUI.createSpeechBubble(
      this, 340, 168, 560, 96,
      'Step 1: Drag the Cleanser to wash away facial oil!',
      `${ch.id}_avatar`
    );

    this.portrait = window.CharacterRenderer.createPortrait(this, 360, 565, {
      characterId: ch.id,
      towelMode: true,
      forceOutfit: 'spa_robe',
      makeup: { foundation: 'none', eyeshadow: 'none', eyeliner: 'none', mascara: 'none', blush: 'none', lipstick: 'none' },
      scale: 1.1
    });

    // Interactive facial overlay layers
    this.washLayer = this.add.graphics().setDepth(10);
    this.maskLayer = this.add.graphics().setDepth(11);
    this.creamLayer = this.add.graphics().setDepth(12);

    // 5 facial acne spots
    this.acneSpots = [];
    [[315, 510], [405, 515], [360, 470], [322, 590], [398, 588]].forEach(([ax, ay]) => {
      const s = this.add.container(ax, ay).setDepth(13);
      const g = this.add.graphics();
      g.fillStyle(0xe85a6b, 0.92);
      g.fillCircle(0, 0, 10);
      g.fillStyle(0xfff1d6, 0.95);
      g.fillCircle(0, 0, 4);
      s.add(g);
      s.cleared = false;
      s.setSize(48, 48).setInteractive({ useHandCursor: true });
      s.on('pointerdown', () => {
        if (this.stage === 3 && !s.cleared) {
          this.applyTool(s.x, s.y);
        }
      });
      this.acneSpots.push(s);
    });

    // Progress bar
    const pbBg = this.add.graphics();
    pbBg.fillStyle(0xffffff, 0.92);
    pbBg.fillRoundedRect(140, 240, 440, 22, 11);
    pbBg.lineStyle(2.5, 0x52d681, 0.8);
    pbBg.strokeRoundedRect(140, 240, 440, 22, 11);
    this.pbFill = this.add.graphics();
    this.pctLabel = this.add.text(360, 278, 'Facial Progress: 0%', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#5C1E4B'
    }).setOrigin(0.5);

    // 5 steps: 0=Cleanser, 1=Rinse Shower, 2=Green Mask, 3=Acne Tool, 4=Moisturizer
    this.stage = 0;
    this.points = 0;

    // Bottom tray
    const tray = this.add.graphics();
    tray.fillStyle(0xffffff, 0.95);
    tray.fillRoundedRect(24, 1040, 672, 190, 36);
    tray.lineStyle(4, 0xff92c8, 1);
    tray.strokeRoundedRect(24, 1040, 672, 190, 36);

    const tools = [
      { key: 'tool_cleanser', label: 'Cleanse', x: 96, idx: 0 },
      { key: 'tool_shower_head', label: 'Wash', x: 228, idx: 1 },
      { key: 'tool_mask_brush', label: 'Mask', x: 360, idx: 2 },
      { key: 'tool_extractor', label: 'Acne', x: 492, idx: 3 },
      { key: 'tool_cream_jar', label: 'Cream', x: 624, idx: 4 }
    ];

    this.toolSprites = [];
    tools.forEach(t => {
      const slot = this.add.graphics();
      slot.fillStyle(0xffeaf5, 1);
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
        const names = ['Cleanse', 'Wash', 'Mask', 'Acne Tool', 'Cream'];
        window.SalonAudio.playClick();
        window.SalonUI.showToast(this, `Use the glowing ${names[this.stage]} next!`, 315);
      }
    });

    this.input.on('drag', (p, obj, dx, dy) => {
      if (obj.stageIdx !== this.stage) return;
      obj.x = dx;
      obj.y = dy;
      if (dx > 235 && dx < 485 && dy > 410 && dy < 660) {
        this.applyTool(dx, dy);
      }
    });

    this.input.on('dragend', (p, obj) => {
      this.tweens.add({ targets: obj, x: obj.homeX, y: obj.homeY, duration: 220, ease: 'Back.easeOut' });
    });

    this.nextBtn = window.SalonUI.createGlossyButton(this, 360, 948, 350, 78, 'NEXT: HAIR SALON', {
      fontSize: '25px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.facial = true;
      window.GameState.save();
      if (window.SalonAds) {
        window.SalonAds.showInterstitial(() => this.scene.start('HairSalonScene'));
      } else {
        this.scene.start('HairSalonScene');
      }
    }).setVisible(false).setDepth(35);
  }

  applyTool(x, y) {
    if (this.stage === 0) {
      this.washLayer.fillStyle(0xffffff, 0.58);
      this.washLayer.fillCircle(x + Phaser.Math.Between(-14, 14), y + Phaser.Math.Between(-14, 14), Phaser.Math.Between(12, 22));
      if (this.points % 3 === 0) window.SalonUI.spawnBubblePop(this, x, y, 0xffffff, 2);
      window.SalonAudio.playBubble();
      this.points++;
      this.setProgress(Math.min(20, this.points));
      if (this.points >= 20) this.advance(1);
    } else if (this.stage === 1) {
      this.washLayer.fillStyle(0x7be0ff, 0.35);
      this.washLayer.fillCircle(x, y + 18, 12);
      if (this.points % 3 === 0) window.SalonUI.spawnBubblePop(this, x, y, 0x9ce8ff, 2);
      window.SalonAudio.playBubble();
      this.points++;
      this.setProgress(20 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.washLayer.clear();
        this.advance(2);
      }
    } else if (this.stage === 2) {
      this.maskLayer.fillStyle(0x7fe089, 0.55);
      this.maskLayer.fillCircle(x, y, 24);
      window.SalonAudio.playBrush();
      this.points++;
      this.setProgress(40 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.tweens.add({ targets: this.maskLayer, alpha: 0, duration: 550 });
        this.advance(3);
      }
    } else if (this.stage === 3) {
      let left = 0;
      this.acneSpots.forEach(s => {
        if (!s.cleared) {
          if (Phaser.Math.Distance.Between(x, y, s.x, s.y) < 38) {
            s.cleared = true;
            window.SalonAudio.playPop();
            window.SalonUI.spawnSparkles(this, s.x, s.y, 4);
            this.tweens.add({ targets: s, scale: 0, alpha: 0, duration: 200 });
          } else {
            left++;
          }
        }
      });
      const done = this.acneSpots.filter(s => s.cleared).length;
      this.setProgress(60 + Math.round((done / this.acneSpots.length) * 20));
      if (left === 0) this.advance(4);
    } else if (this.stage === 4) {
      this.creamLayer.fillStyle(0xfff3f9, 0.45);
      this.creamLayer.fillCircle(x, y, 22);
      window.SalonAudio.playBrush();
      this.points++;
      this.setProgress(80 + Math.min(20, this.points));
      if (this.points >= 20) {
        this.stage = 5;
        this.tweens.add({ targets: this.creamLayer, alpha: 0, duration: 500 });
        this.tweens.add({ targets: this.maskLayer, alpha: 0, duration: 300 });
        const glow = this.add.graphics().setDepth(9);
        glow.fillStyle(0xfff5b8, 0.3);
        glow.fillCircle(360, 520, 175);
        window.SalonAudio.playComplete();
        window.SalonUI.spawnSparkles(this, 360, 520, 22);
        this.bubble.setText('Crystal clear, radiant skin! Ready for Hair Salon!');
        this.ringG.clear();
        this.nextBtn.setVisible(true);
      }
    }
  }

  advance(next) {
    this.stage = next;
    this.points = 0;
    window.SalonAudio.playSparkle();
    this.updateStageUI();
  }

  setProgress(pct) {
    this.pbFill.clear();
    this.pbFill.fillStyle(0x52d681, 1);
    this.pbFill.fillRoundedRect(144, 244, Math.max(16, 432 * (pct / 100)), 14, 7);
    if (this.pctLabel) this.pctLabel.setText(`Facial Progress: ${pct}%`);
  }

  updateStageUI() {
    const msgs = [
      'Step 1: Drag the Cleanser to wash away facial oil!',
      'Step 2: Use the Shower Sprayer to rinse off foam!',
      'Step 3: Paint on the soothing green Face Mask!',
      'Step 4: Clear the skin spots with the Acne Tool!',
      'Step 5: Apply Moisturizing Cream for a radiant glow!'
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
