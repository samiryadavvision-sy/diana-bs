class FinalResultScene extends Phaser.Scene {
  constructor() {
    super('FinalResultScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_main_menu');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'DressUpScene',
      showSound: true,
      title: 'GLAMOROUS REVEAL'
    });

    const ch = window.GameState.getCharacter();

    const coinLabel = () => `${window.GameState.coins || 0} Coins • +50 FREE`;
    const coinBtn = window.SalonUI.createGlossyButton(this, 360, 144, 304, 48, coinLabel(), {
      fontSize: '18px',
      fillTop: 0xffd166,
      fillBottom: 0xd98a12,
      textColor: '#3D1300',
      borderColor: 0xfff3b0,
      noStroke: true
    }, () => {
      if (!window.SalonAds) {
        window.SalonUI.showToast(this, 'Bonus ad not ready yet. Try again shortly!', 220);
        return;
      }
      window.SalonAds.showRewarded(
        (earned) => {
          coinBtn.labelObj.setText(coinLabel());
          window.SalonAudio.playComplete();
          window.SalonUI.spawnSparkles(this, 360, 144, 14);
          window.SalonUI.showToast(this, `+${earned} Bonus Coins Earned!`, 220);
        },
        () => {
          window.SalonUI.showToast(this, 'Bonus ad not ready right now. Try again shortly!', 220);
        }
      );
    }).setDepth(25);

    // Spotlight glow & stage pedestal
    const glow = this.add.graphics();
    glow.fillStyle(0xffd166, 0.22);
    glow.fillCircle(360, 480, 275);
    glow.fillStyle(0xff92c8, 0.34);
    glow.fillEllipse(360, 845, 360, 62);
    glow.lineStyle(3, 0xffe066, 0.85);
    glow.strokeEllipse(360, 845, 360, 62);

    // Final full-body styled character portrait (tiara down to shoes!)
    window.CharacterRenderer.createPortrait(this, 360, 405, {
      characterId: ch.id,
      hairStyleId: window.GameState.hairStyleId,
      hairColorHex: window.GameState.hairColorHex,
      hairHighlightHex: window.GameState.hairHighlightHex,
      hairShadowHex: window.GameState.hairShadowHex,
      makeup: window.GameState.makeup,
      outfit: window.GameState.outfit,
      fullBody: true,
      scale: 0.78
    });

    // Celebration stars & sparkles
    window.SalonAudio.playComplete();
    window.SalonUI.spawnSparkles(this, 360, 460, 24);
    this.time.addEvent({
      delay: 1600,
      loop: true,
      callback: () => {
        if (this.scene.isActive()) window.SalonUI.spawnSparkles(this, 360, 480, 6);
      }
    });

    // Rating banner
    const card = this.add.graphics();
    card.fillStyle(0x421040, 0.92);
    card.fillRoundedRect(46, 882, 628, 178, 34);
    card.lineStyle(4, 0xffe066, 1);
    card.strokeRoundedRect(46, 882, 628, 178, 34);

    for (let i = 0; i < 5; i++) {
      this.add.image(220 + i * 70, 928, 'ic_star').setDisplaySize(44, 44);
    }

    const stObj = window.SALON_DATA.HAIR_STYLES.find(s => s.id === window.GameState.hairStyleId);
    const drObj = window.SALON_DATA.OUTFITS.dresses.find(d => d.id === window.GameState.outfit.dress);
    const shObj = window.SALON_DATA.OUTFITS.shoes.find(s => s.id === window.GameState.outfit.shoes);

    this.add.text(360, 976, `${ch.name}'s Royal Salon Makeover!`, {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    this.add.text(360, 1018, `${stObj ? stObj.name : ''} • ${drObj ? drObj.name : ''} • ${shObj ? shObj.name : ''}`, {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '18px',
      color: '#FFD1EC'
    }).setOrigin(0.5);

    // Three action buttons: Saved Looks, Play Again, Main Menu
    window.SalonUI.createGlossyButton(this, 138, 1148, 200, 78, `LOOKS (${window.GameState.savedLooks.length})`, {
      fontSize: '20px',
      fillTop: 0xffb347,
      fillBottom: 0xd4761c
    }, () => {
      this.openSavedLooksModal();
    });

    window.SalonUI.createGlossyButton(this, 360, 1148, 210, 78, 'PLAY AGAIN', {
      fontSize: '21px',
      fillTop: 0x9b5de5,
      fillBottom: 0x6226b5
    }, () => {
      this.scene.start('ActivityHubScene');
    });

    window.SalonUI.createGlossyButton(this, 582, 1148, 200, 78, 'MAIN MENU', {
      fontSize: '21px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      this.scene.start('MainMenuScene');
    });
  }

  openSavedLooksModal() {
    const overlay = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x16041a, 0.78).setInteractive();
    overlay.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x421142, 0.98);
    panel.fillRoundedRect(54, 175, 612, 920, 38);
    panel.lineStyle(4, 0xffe066, 1);
    panel.strokeRoundedRect(54, 175, 612, 920, 38);
    overlay.add(panel);

    overlay.add(this.add.text(360, 234, 'SAVED LOOKBOOK', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#FFE066'
    }).setOrigin(0.5));

    const looks = window.GameState.savedLooks || [];
    if (looks.length === 0) {
      overlay.add(this.add.text(360, 560, 'No saved looks yet!\nFinish Dress Up to add your style.', {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '24px',
        color: '#FFD6EC',
        align: 'center'
      }).setOrigin(0.5));
    } else {
      looks.slice(0, 6).forEach((lk, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 212 + col * 296;
        const cy = 385 + row * 210;
        const card = this.add.graphics();
        card.fillStyle(0xfff4fb, 0.96);
        card.fillRoundedRect(cx - 128, cy - 92, 256, 184, 24);
        card.lineStyle(3.5, 0xff92c8, 1);
        card.strokeRoundedRect(cx - 128, cy - 92, 256, 184, 24);
        overlay.add(card);

        const colorMeta = window.SALON_DATA.HAIR_COLORS.find(c => c.hex.toLowerCase() === (lk.hairColorHex || '').toLowerCase());
        const mini = window.CharacterRenderer.createPortrait(this, cx, cy - 12, {
          characterId: lk.characterId,
          hairStyleId: lk.hairStyleId,
          hairColorHex: lk.hairColorHex,
          hairHighlightHex: colorMeta ? colorMeta.highlight : '#FFFFFF',
          hairShadowHex: colorMeta ? colorMeta.shadow : '#3A1E3D',
          forceOutfit: lk.dress,
          outfit: { dress: lk.dress, tiara: lk.tiara || 'none' },
          animate: false,
          scale: 0.28
        });
        overlay.add(mini);

        const chObj = window.SALON_DATA.CHARACTERS.find(c => c.id === lk.characterId);
        overlay.add(this.add.text(cx, cy + 70, `${chObj ? chObj.name : 'Diana'} • ${lk.timestamp || ''}`, {
          fontFamily: 'Trebuchet MS, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#5C1E4B'
        }).setOrigin(0.5));
      });
    }

    const closeBtn = window.SalonUI.createGlossyButton(
      this, 360, 1020, 240, 68, 'CLOSE',
      { fontSize: '24px', fillTop: 0xff75b8, fillBottom: 0xe02581 },
      () => overlay.destroy()
    );
    overlay.add(closeBtn);
  }
}
