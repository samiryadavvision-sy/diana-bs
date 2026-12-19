class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    window.SalonAudio.init(this);
    window.SalonUI.addBackground(this, 'bg_main_menu');

    // Soft glowing aura behind Diana (Ref #2)
    const aura = this.add.graphics();
    aura.fillStyle(0xffa6de, 0.22);
    aura.fillCircle(360, 620, 260);
    aura.fillStyle(0xffffff, 0.14);
    aura.fillCircle(360, 620, 175);
    this.tweens.add({
      targets: aura,
      alpha: { from: 0.65, to: 1 },
      duration: 1800,
      yoyo: true,
      repeat: -1
    });

    // Princess Diana character in purple wavy hair + pink ballgown (Ref #2)
    const princess = window.CharacterRenderer.createPortrait(this, 360, 665, {
      characterId: 'diana',
      hairStyleId: 'princess_waves',
      hairColorHex: '#8B4FD9',
      hairHighlightHex: '#C99BFF',
      hairShadowHex: '#522294',
      forceOutfit: 'princess_pink',
      outfit: { dress: 'princess_pink', tiara: 'gold_tiara', necklace: 'pearl_choker', earrings: 'pink_hearts' },
      makeup: { foundation: 'porcelain', eyeshadow: 'rose_glitter', eyeliner: 'classic_wing', mascara: 'flutter', blush: 'petal_pink', lipstick: 'candy_pink' },
      scale: 1.15
    });

    // Floating sparkle stars around character
    const spCoords = [[140, 480], [580, 450], [115, 700], [600, 690], [210, 340], [515, 340]];
    spCoords.forEach(([sx, sy], i) => {
      const star = this.add.image(sx, sy, 'ic_sparkle').setDisplaySize(32, 32).setAlpha(0.75);
      this.tweens.add({
        targets: star,
        scale: { from: 0.7, to: 1.25 },
        alpha: { from: 0.35, to: 1 },
        y: sy - 14,
        duration: 1300 + i * 220,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    // Ornate Top Logo: DIANA DIY BEAUTY SALON (Ref #2)
    const logoCont = this.add.container(360, 175);
    const crown = this.add.image(-128, -56, 'ic_crown').setDisplaySize(54, 54).setAngle(-16);
    const titleMain = this.add.text(0, -16, 'DIANA', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '78px',
      fontStyle: 'bold',
      color: '#FFF1FA',
      stroke: '#8B185A',
      strokeThickness: 12
    }).setOrigin(0.5);

    const ribbon = this.add.graphics();
    ribbon.fillStyle(0xb52b79, 1);
    ribbon.fillRoundedRect(-195, 30, 390, 50, 25);
    ribbon.lineStyle(3, 0xffd166, 1);
    ribbon.strokeRoundedRect(-195, 30, 390, 50, 25);

    const titleSub = this.add.text(0, 55, 'DIY BEAUTY SALON', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#FFE599',
      stroke: '#460B35',
      strokeThickness: 4
    }).setOrigin(0.5);

    logoCont.add([ribbon, titleMain, titleSub, crown]);
    this.tweens.add({
      targets: logoCont,
      y: 183,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Top-right Sound & Settings buttons
    const sndKey = window.GameState.soundEnabled ? 'ic_sound_on' : 'ic_sound_off';
    this.sndBtn = window.SalonUI.createCircleIconButton(this, 578, 72, 28, sndKey, 0x462054, () => {
      const on = window.SalonAudio.toggleSound();
      if (this.sndBtn.iconImg) this.sndBtn.iconImg.setTexture(on ? 'ic_sound_on' : 'ic_sound_off');
    });

    window.SalonUI.createCircleIconButton(this, 654, 72, 28, 'ic_settings', 0x462054, () => {
      this.openSettingsModal();
    });

    // Large Pink PLAY Button (Ref #2)
    const playBtn = window.SalonUI.createGlossyButton(this, 360, 1065, 370, 92, 'PLAY', {
      iconKey: 'ic_play',
      fontSize: '38px',
      fillTop: 0xff77bd,
      fillBottom: 0xe32482
    }, () => {
      window.SalonAudio.playSparkle();
      this.scene.start('ActivityHubScene');
    });
    this.tweens.add({
      targets: playBtn,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // MORE GAMES Button below Play (Ref #2)
    window.SalonUI.createGlossyButton(this, 360, 1170, 290, 62, 'MORE GAMES', {
      fontSize: '23px',
      fillTop: 0x5c1c57,
      fillBottom: 0x3b0f39,
      borderColor: 0xf6a2d2
    }, () => {
      this.openMoreGamesModal();
    });
  }

  openMoreGamesModal() {
    const overlay = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x16041a, 0.74).setInteractive();
    overlay.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x421142, 0.98);
    panel.fillRoundedRect(72, 265, 576, 740, 38);
    panel.lineStyle(4, 0xffe066, 1);
    panel.strokeRoundedRect(72, 265, 576, 740, 38);
    overlay.add(panel);

    overlay.add(this.add.text(360, 326, 'MORE SALON MODES', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#FFE066'
    }).setOrigin(0.5));

    const modes = [
      { label: 'How to Play Tutorial', icon: 'ic_sparkle', scene: 'HomeSpaTutorialScene', top: 0xff77bd, bot: 0xd91f7b },
      { label: 'Home Spa Back Treatment', icon: 'tool_cleanser', scene: 'HomeSpaBackScene', top: 0x62d5b4, bot: 0x2a9d7c },
      { label: '12 Hairstyle Gallery', icon: 'ic_crown', scene: 'HairstyleGridScene', top: 0xb77cff, bot: 0x7b3fe4 },
      { label: 'Glam Makeup Studio', icon: 'mk_lipstick', scene: 'MakeupScene', top: 0xff6b9e, bot: 0xcf2563 },
      { label: 'Royal Dress Up Closet', icon: 'dress_princess', scene: 'DressUpScene', top: 0xffb347, bot: 0xd4761c }
    ];

    modes.forEach((m, idx) => {
      const btn = window.SalonUI.createGlossyButton(
        this, 360, 420 + idx * 92, 468, 72, m.label,
        { iconKey: m.icon, fontSize: '22px', fillTop: m.top, fillBottom: m.bot },
        () => {
          overlay.destroy();
          this.scene.start(m.scene);
        }
      );
      overlay.add(btn);
    });

    const closeBtn = window.SalonUI.createGlossyButton(
      this, 360, 922, 230, 66, 'CLOSE',
      { fontSize: '24px', fillTop: 0x6f2d68, fillBottom: 0x4b1846, borderColor: 0xf4a0ce },
      () => overlay.destroy()
    );
    overlay.add(closeBtn);
  }

  openSettingsModal() {
    const overlay = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x16041a, 0.72).setInteractive();
    overlay.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x421142, 0.98);
    panel.fillRoundedRect(90, 340, 540, 575, 36);
    panel.lineStyle(4, 0xff92c8, 1);
    panel.strokeRoundedRect(90, 340, 540, 575, 36);
    overlay.add(panel);

    overlay.add(this.add.text(360, 404, 'SALON SETTINGS', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: '#FFE066'
    }).setOrigin(0.5));

    const sndBtn = window.SalonUI.createGlossyButton(
      this, 360, 496, 380, 72,
      'Sound Effects: ' + (window.GameState.soundEnabled ? 'ON' : 'OFF'),
      { fontSize: '24px', fillTop: 0xff6fb5, fillBottom: 0xd6257e },
      () => {
        const on = window.SalonAudio.toggleSound();
        sndBtn.labelObj.setText('Sound Effects: ' + (on ? 'ON' : 'OFF'));
        if (this.sndBtn && this.sndBtn.iconImg) {
          this.sndBtn.iconImg.setTexture(on ? 'ic_sound_on' : 'ic_sound_off');
        }
      }
    );
    overlay.add(sndBtn);

    const musBtn = window.SalonUI.createGlossyButton(
      this, 360, 588, 380, 72,
      'Salon Music: ' + (window.GameState.musicEnabled ? 'ON' : 'OFF'),
      { fontSize: '24px', fillTop: 0x9b5de5, fillBottom: 0x6a2cb5 },
      () => {
        const on = window.SalonAudio.toggleMusic();
        musBtn.labelObj.setText('Salon Music: ' + (on ? 'ON' : 'OFF'));
      }
    );
    overlay.add(musBtn);

    const tutBtn = window.SalonUI.createGlossyButton(
      this, 360, 678, 380, 68,
      'Spa Tutorial Guide',
      { fontSize: '22px', fillTop: 0x62d5b4, fillBottom: 0x2a9d7c },
      () => {
        overlay.destroy();
        this.scene.start('HomeSpaTutorialScene');
      }
    );
    overlay.add(tutBtn);

    const resetBtn = window.SalonUI.createGlossyButton(
      this, 360, 766, 380, 68,
      'Reset Salon Progress',
      { fontSize: '22px', fillTop: 0x6f2d68, fillBottom: 0x4b1846, borderColor: 0xf4a0ce },
      () => {
        localStorage.removeItem(window.SALON_DATA.STORAGE_KEY);
        Object.keys(window.GameState.completed).forEach(k => { window.GameState.completed[k] = false; });
        window.GameState.savedLooks = [];
        window.GameState.selectCharacter('diana');
        overlay.destroy();
        window.SalonUI.showToast(this, 'Salon progress reset!', 240);
      }
    );
    overlay.add(resetBtn);

    const closeBtn = window.SalonUI.createGlossyButton(
      this, 360, 856, 220, 64,
      'CLOSE',
      { fontSize: '24px', fillTop: 0xff8dc4, fillBottom: 0xe32482 },
      () => overlay.destroy()
    );
    overlay.add(closeBtn);
  }
}
