class HomeSpaTutorialScene extends Phaser.Scene {
  constructor() {
    super('HomeSpaTutorialScene');
  }

  create() {
    this.stepIndex = 0;
    this.steps = [
      {
        pill: '1 / 3',
        badge: 'STEP 1 • HOME SPA',
        title: 'Relaxing DIY Home Spa',
        desc: 'Craft soothing face masks, refresh Diana\'s skin, and prep for a glowing makeover.'
      },
      {
        pill: '2 / 3',
        badge: 'STEP 2 • HAIR MAKEOVER',
        title: 'Glossy Color & Styles',
        desc: 'Wash, dry, dye, and try 12 glamorous hairstyles with instant color previews.'
      },
      {
        pill: '3 / 3',
        badge: 'STEP 3 • GLAM & DRESS UP',
        title: 'Makeup & Royal Gowns',
        desc: 'Apply sparkling eyeshadow, lipstick, tiaras, and ballgowns for the big reveal!'
      }
    ];

    window.SalonUI.addBackground(this, 'bg_salon_vanity');

    // Top tutorial bar matching Ref #3 (Sound, 1/3 pill, Skip)
    const sndKey = window.GameState.soundEnabled ? 'ic_sound_on' : 'ic_sound_off';
    const sndBtn = window.SalonUI.createCircleIconButton(this, 78, 72, 28, sndKey, 0x462054, () => {
      const on = window.SalonAudio.toggleSound();
      if (sndBtn.iconImg) sndBtn.iconImg.setTexture(on ? 'ic_sound_on' : 'ic_sound_off');
    });

    const pillG = this.add.graphics();
    pillG.fillStyle(0x4a1647, 0.85);
    pillG.fillRoundedRect(298, 48, 124, 48, 24);
    pillG.lineStyle(2.5, 0xf6a2d2, 0.9);
    pillG.strokeRoundedRect(298, 48, 124, 48, 24);
    this.stepPillTxt = this.add.text(360, 72, '1 / 3', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    window.SalonUI.createGlossyButton(this, 634, 72, 118, 48, 'Skip', {
      fontSize: '21px',
      fillTop: 0x5c1f57,
      fillBottom: 0x3b0f39,
      borderColor: 0xf6a2d2
    }, () => {
      this.scene.start('HomeSpaBackScene');
    });

    // Home & Sparkle mini icons inside frame (Ref #3)
    window.SalonUI.createCircleIconButton(this, 64, 152, 26, 'ic_home', 0xff4da6, () => {
      this.scene.start('MainMenuScene');
    });
    this.add.image(652, 152, 'ic_sparkle').setDisplaySize(42, 42);

    // Seated character in white hair towel & white robe with soothing green mask (Ref #3)
    const ch = window.GameState.getCharacter();
    this.charModel = window.CharacterRenderer.createPortrait(this, 360, 490, {
      characterId: ch.id,
      towelMode: true,
      spaMaskMode: true,
      forceOutfit: 'spa_robe',
      makeup: { foundation: 'none', eyeshadow: 'none', eyeliner: 'none', mascara: 'none', blush: 'none', lipstick: 'none' },
      scale: 1.05
    });

    // Animated beauty tool gently moving next to the character
    this.brush = this.add.image(462, 515, 'tool_mask_brush').setDisplaySize(126, 126).setAngle(-18);
    this.tweens.add({
      targets: this.brush,
      x: 432,
      y: 492,
      angle: -8,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Bottom dark-plum glassmorphic card (Ref #3)
    const card = this.add.graphics();
    card.fillStyle(0x3a0c35, 0.92);
    card.fillRoundedRect(34, 775, 652, 455, 42);
    card.lineStyle(3.5, 0xf6a2d2, 0.85);
    card.strokeRoundedRect(34, 775, 652, 455, 42);

    this.badgeTxt = this.add.text(360, 835, '', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#FF92C8'
    }).setOrigin(0.5);

    this.titleTxt = this.add.text(360, 895, '', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    this.descTxt = this.add.text(360, 980, '', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '23px',
      color: '#FCDFF0',
      align: 'center',
      wordWrap: { width: 540 }
    }).setOrigin(0.5);

    this.dotsG = this.add.graphics();

    const nextBtn = window.SalonUI.createGlossyButton(this, 360, 1145, 520, 84, 'NEXT', {
      fontSize: '32px',
      fillTop: 0xff77bd,
      fillBottom: 0xe32482
    }, () => {
      if (this.stepIndex < this.steps.length - 1) {
        this.stepIndex++;
        this.renderStep();
      } else {
        window.GameState.completed.homeSpaTutorial = true;
        window.GameState.save();
        this.scene.start('HomeSpaBackScene');
      }
    });

    this.renderStep();
  }

  renderStep() {
    const s = this.steps[this.stepIndex];
    this.stepPillTxt.setText(s.pill);
    this.badgeTxt.setText(s.badge);
    this.titleTxt.setText(s.title);
    this.descTxt.setText(s.desc);

    this.dotsG.clear();
    for (let i = 0; i < 3; i++) {
      this.dotsG.fillStyle(i === this.stepIndex ? 0xff66b3 : 0x7c3e73, 1);
      if (i === this.stepIndex) {
        this.dotsG.fillRoundedRect(320 + i * 30, 1058, 28, 12, 6);
      } else {
        this.dotsG.fillCircle(334 + i * 34, 1064, 6);
      }
    }

    // Update live preview character & floating prop for each tutorial step
    if (this.stepIndex === 0) {
      this.charModel.refresh({
        towelMode: true,
        spaMaskMode: true,
        forceOutfit: 'spa_robe',
        makeup: { foundation: 'none', eyeshadow: 'none', eyeliner: 'none', mascara: 'none', blush: 'none', lipstick: 'none' }
      });
      this.brush.setTexture('tool_mask_brush');
    } else if (this.stepIndex === 1) {
      this.charModel.refresh({
        towelMode: false,
        spaMaskMode: false,
        hairStyleId: 'princess_waves',
        hairColorHex: '#A8C8FF',
        hairHighlightHex: '#E4F0FF',
        hairShadowHex: '#6B95E0',
        forceOutfit: 'spa_robe'
      });
      this.brush.setTexture('tool_dye_brush');
    } else {
      this.charModel.refresh({
        towelMode: false,
        spaMaskMode: false,
        hairStyleId: 'princess_waves',
        hairColorHex: '#8B4FD9',
        hairHighlightHex: '#C99BFF',
        hairShadowHex: '#522294',
        forceOutfit: 'princess_pink',
        outfit: { dress: 'princess_pink', tiara: 'gold_tiara', necklace: 'pearl_choker', earrings: 'pink_hearts' },
        makeup: { foundation: 'porcelain', eyeshadow: 'rose_glitter', eyeliner: 'classic_wing', mascara: 'flutter', blush: 'petal_pink', lipstick: 'candy_pink' }
      });
      this.brush.setTexture('mk_lipstick');
    }
    window.SalonUI.spawnSparkles(this, 360, 460, 8);
  }
}
