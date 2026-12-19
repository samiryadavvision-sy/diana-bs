class HomeSpaBackScene extends Phaser.Scene {
  constructor() {
    super('HomeSpaBackScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_spa_room');
    const ch = window.GameState.getCharacter();

    // Character viewed from the back (Ref #1)
    this.backChar = window.CharacterRenderer.createBackSpaCharacter(this, 360, 620, ch);

    // Back treatment layers
    this.cleanserLayer = this.add.graphics();
    this.foamLayer = this.add.graphics();
    this.creamLayer = this.add.graphics();
    this.glowLayer = this.add.graphics();

    // 6 interactive pimples/spots on the back (Ref #1)
    this.pimples = [];
    const pCoords = [
      [295, 535], [420, 560], [345, 625],
      [398, 675], [310, 710], [372, 745]
    ];
    pCoords.forEach(([px, py]) => {
      const p = this.add.container(px, py);
      const g = this.add.graphics();
      g.fillStyle(0xe85a6b, 0.9);
      g.fillCircle(0, 0, 13);
      g.fillStyle(0xfff1d6, 0.95);
      g.fillCircle(-1, -1, 5);
      p.add(g);
      p.cleared = false;
      p.setSize(58, 58).setInteractive({ useHandCursor: true });
      p.on('pointerdown', () => {
        if (this.stage === 2 && !p.cleared) {
          this.applyToolAt(p.x, p.y);
        }
      });
      this.pimples.push(p);
    });

    // Top Speech Bubble + Avatar + Home & Skip/Next buttons (Ref #1)
    this.bubble = window.SalonUI.createSpeechBubble(
      this, 315, 118, 520, 108,
      'Step 1: Drag the Cleanser bottle across the back skin!',
      `${ch.id}_avatar`
    );

    window.SalonUI.createCircleIconButton(this, 654, 90, 32, 'ic_home', 0xff4da6, () => {
      this.scene.start('MainMenuScene');
    });
    window.SalonUI.createCircleIconButton(this, 654, 168, 28, 'ic_skip', 0xff9f38, () => {
      this.scene.start('FacialTreatmentScene');
    });

    // Progress Bar
    const pbBg = this.add.graphics();
    pbBg.fillStyle(0xffffff, 0.92);
    pbBg.fillRoundedRect(130, 210, 460, 24, 12);
    pbBg.lineStyle(3, 0xff85c0, 1);
    pbBg.strokeRoundedRect(130, 210, 460, 24, 12);
    this.pbFill = this.add.graphics();
    this.stepLabel = this.add.text(360, 250, 'Spa Progress: 0%', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#6E225B'
    }).setOrigin(0.5);

    // Stage tracking
    this.stage = 0; // 0: Cleanser, 1: Sponge, 2: Extractor, 3: Cream, 4: Done
    this.stageProgress = 0;
    this.cleanserPoints = 0;
    this.foamPoints = 0;
    this.creamPoints = 0;

    // Bottom Tool Tray (Ref #1)
    const tray = this.add.graphics();
    tray.fillStyle(0xffffff, 0.94);
    tray.fillRoundedRect(28, 1045, 664, 185, 36);
    tray.lineStyle(4, 0xffa6d5, 1);
    tray.strokeRoundedRect(28, 1045, 664, 185, 36);

    const toolSpecs = [
      { key: 'tool_cleanser', label: 'Cleanser', x: 118, stageIdx: 0 },
      { key: 'tool_sponge', label: 'Sponge', x: 278, stageIdx: 1 },
      { key: 'tool_extractor', label: 'Remover', x: 438, stageIdx: 2 },
      { key: 'tool_cream_jar', label: 'Cream', x: 598, stageIdx: 3 }
    ];

    this.toolSprites = [];
    toolSpecs.forEach((spec) => {
      const slot = this.add.graphics();
      slot.fillStyle(0xffeaf5, 1);
      slot.fillCircle(spec.x, 1122, 56);
      slot.lineStyle(3, 0xff92c8, 0.8);
      slot.strokeCircle(spec.x, 1122, 56);

      this.add.text(spec.x, 1196, spec.label, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#6E225B'
      }).setOrigin(0.5);

      const spr = this.add.image(spec.x, 1122, spec.key)
        .setDisplaySize(102, 102)
        .setDepth(20)
        .setInteractive({ draggable: true, useHandCursor: true });

      spr.homeX = spec.x;
      spr.homeY = 1122;
      spr.stageIdx = spec.stageIdx;
      this.input.setDraggable(spr);
      this.toolSprites.push(spr);
    });

    // Active tool highlight pulse
    this.highlightRing = this.add.graphics().setDepth(15);
    this.updateStageUI();

    // Drag interactions
    this.input.on('dragstart', (pointer, obj) => {
      if (obj.stageIdx !== this.stage) {
        window.SalonAudio.playClick();
        this.tweens.add({ targets: obj, x: obj.homeX + 8, duration: 50, yoyo: true, repeat: 2 });
        if (this.stage < 4) {
          const names = ['Cleanser', 'Sponge', 'Remover', 'Cream'];
          window.SalonUI.showToast(this, `Use the glowing ${names[this.stage]} next!`, 300);
        }
        return;
      }
      obj.setScale(1.14);
      window.SalonAudio.playClick();
    });

    this.input.on('drag', (pointer, obj, dragX, dragY) => {
      if (obj.stageIdx !== this.stage) return;
      obj.x = dragX;
      obj.y = dragY;

      // Check if over back skin region
      if (dragX > 220 && dragX < 500 && dragY > 440 && dragY < 790) {
        this.applyToolAt(dragX, dragY);
      }
    });

    this.input.on('dragend', (pointer, obj) => {
      this.tweens.add({
        targets: obj,
        x: obj.homeX,
        y: obj.homeY,
        scale: 1,
        duration: 240,
        ease: 'Back.easeOut'
      });
    });

    // Hidden NEXT button shown when back treatment finishes
    this.nextBtn = window.SalonUI.createGlossyButton(this, 360, 955, 340, 78, 'NEXT: FACIAL SPA', {
      fontSize: '26px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.homeSpaBack = true;
      window.GameState.save();
      if (window.SalonAds) {
        window.SalonAds.showInterstitial(() => this.scene.start('FacialTreatmentScene'));
      } else {
        this.scene.start('FacialTreatmentScene');
      }
    }).setVisible(false).setDepth(30);
  }

  applyToolAt(x, y) {
    if (this.stage === 0) {
      // Cleanser droplets
      this.cleanserLayer.fillStyle(0x8bf0d9, 0.52);
      this.cleanserLayer.fillCircle(x + Phaser.Math.Between(-18, 18), y + Phaser.Math.Between(-18, 18), Phaser.Math.Between(12, 22));
      if (this.cleanserPoints % 3 === 0) window.SalonUI.spawnBubblePop(this, x, y, 0xa8f7e4, 2);
      window.SalonAudio.playBubble();
      this.cleanserPoints++;
      this.updateProgress(Math.min(25, Math.round((this.cleanserPoints / 22) * 25)));
      if (this.cleanserPoints >= 22) {
        this.advanceStage(1);
      }
    } else if (this.stage === 1) {
      // Sponge creates rich white foam lather and clears cleanser tint
      this.foamLayer.fillStyle(0xffffff, 0.72);
      this.foamLayer.fillCircle(x + Phaser.Math.Between(-20, 20), y + Phaser.Math.Between(-20, 20), Phaser.Math.Between(14, 26));
      if (this.foamPoints % 3 === 0) window.SalonUI.spawnBubblePop(this, x, y, 0xffffff, 3);
      window.SalonAudio.playBubble();
      this.foamPoints++;
      this.updateProgress(25 + Math.min(25, Math.round((this.foamPoints / 24) * 25)));
      if (this.foamPoints >= 24) {
        this.cleanserLayer.clear();
        this.tweens.add({ targets: this.foamLayer, alpha: 0, duration: 500 });
        this.advanceStage(2);
      }
    } else if (this.stage === 2) {
      // Pimple extractor clears pimples on touch
      let remaining = 0;
      this.pimples.forEach(p => {
        if (!p.cleared) {
          const dist = Phaser.Math.Distance.Between(x, y, p.x, p.y);
          if (dist < 42) {
            p.cleared = true;
            window.SalonAudio.playPop();
            window.SalonUI.spawnSparkles(this, p.x, p.y, 5);
            this.tweens.add({
              targets: p,
              scale: 0,
              alpha: 0,
              duration: 220,
              onComplete: () => p.setVisible(false)
            });
          } else {
            remaining++;
          }
        }
      });
      const clearedCount = this.pimples.filter(p => p.cleared).length;
      this.updateProgress(50 + Math.round((clearedCount / this.pimples.length) * 25));
      if (remaining === 0) {
        this.advanceStage(3);
      }
    } else if (this.stage === 3) {
      // Soothing cream application
      this.creamLayer.fillStyle(0xfff0f7, 0.48);
      this.creamLayer.fillCircle(x + Phaser.Math.Between(-15, 15), y + Phaser.Math.Between(-15, 15), Phaser.Math.Between(16, 28));
      window.SalonAudio.playBrush();
      this.creamPoints++;
      this.updateProgress(75 + Math.min(25, Math.round((this.creamPoints / 22) * 25)));
      if (this.creamPoints >= 22) {
        this.finishTreatment();
      }
    }
  }

  advanceStage(nextStage) {
    this.stage = nextStage;
    window.SalonAudio.playSparkle();
    this.updateStageUI();
  }

  finishTreatment() {
    this.stage = 4;
    this.tweens.add({ targets: this.creamLayer, alpha: 0.15, duration: 600 });
    this.glowLayer.fillStyle(0xfff7cc, 0.25);
    this.glowLayer.fillEllipse(360, 620, 220, 250);
    window.SalonAudio.playComplete();
    window.SalonUI.spawnSparkles(this, 360, 600, 18);
    this.bubble.setText('Glowing, smooth skin! Back spa treatment complete!');
    this.highlightRing.clear();
    this.nextBtn.setVisible(true);
    this.tweens.add({ targets: this.nextBtn, scale: { from: 0.85, to: 1 }, duration: 320, ease: 'Back.easeOut' });
  }

  updateProgress(pct) {
    this.pbFill.clear();
    this.pbFill.fillStyle(0xff5ca8, 1);
    this.pbFill.fillRoundedRect(134, 214, Math.max(18, 452 * (pct / 100)), 16, 8);
    this.stepLabel.setText(`Spa Progress: ${pct}%`);
  }

  updateStageUI() {
    const msgs = [
      'Step 1: Drag the Cleanser bottle across the back skin!',
      'Step 2: Scrub with the Sponge to wash away impurities!',
      'Step 3: Use the Blemish Tool over each red spot to clear!',
      'Step 4: Apply soothing Skincare Cream for a silky glow!'
    ];
    if (msgs[this.stage]) this.bubble.setText(msgs[this.stage]);

    this.highlightRing.clear();
    if (this.ringTween) {
      this.ringTween.stop();
      this.ringTween = null;
    }
    this.highlightRing.setAlpha(1);
    const activeSpr = this.toolSprites[this.stage];
    if (activeSpr) {
      this.highlightRing.lineStyle(6, 0xffe066, 1);
      this.highlightRing.strokeCircle(activeSpr.homeX, activeSpr.homeY, 62);
      this.ringTween = this.tweens.add({
        targets: this.highlightRing,
        alpha: { from: 0.45, to: 1 },
        duration: 550,
        yoyo: true,
        repeat: -1
      });
    }
  }
}
