class ActivityHubScene extends Phaser.Scene {
  constructor() {
    super('ActivityHubScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_grid_purple');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'MainMenuScene',
      showSound: true,
      title: 'CHOOSE ACTIVITY'
    });

    // Character Selection Strip + Rewarded Bonus Coins Pill
    this.add.text(182, 138, 'Select Your Model', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '23px',
      fontStyle: 'bold',
      color: '#FFE6F4'
    }).setOrigin(0.5);

    const coinLabel = () => `${window.GameState.coins || 0} Coins • +50 FREE`;
    const coinBtn = window.SalonUI.createGlossyButton(this, 526, 138, 304, 48, coinLabel(), {
      fontSize: '18px',
      fillTop: 0xffd166,
      fillBottom: 0xd98a12,
      textColor: '#3D1300',
      borderColor: 0xfff3b0,
      noStroke: true
    }, () => {
      if (!window.SalonAds) {
        window.SalonUI.showToast(this, 'Bonus ad not ready yet. Try again shortly!', 290);
        return;
      }
      window.SalonAds.showRewarded(
        (earned) => {
          coinBtn.labelObj.setText(coinLabel());
          window.SalonAudio.playComplete();
          window.SalonUI.spawnSparkles(this, 526, 138, 12);
          window.SalonUI.showToast(this, `+${earned} Bonus Coins Earned!`, 290);
        },
        () => {
          window.SalonUI.showToast(this, 'Bonus ad not ready right now. Try again shortly!', 290);
        }
      );
    });

    this.charCards = [];
    window.SALON_DATA.CHARACTERS.forEach((ch, idx) => {
      const cx = 120 + idx * 160;
      const cy = 232;
      const isSel = window.GameState.characterId === ch.id;

      const card = this.add.container(cx, cy);
      const bg = this.add.graphics();
      card.add(bg);

      const faceCircle = this.add.graphics();
      faceCircle.fillStyle(0xfff1f8, 1);
      faceCircle.fillCircle(0, -14, 42);
      card.add(faceCircle);

      const colorMeta = window.SALON_DATA.HAIR_COLORS.find(c => c.hex.toLowerCase() === ch.defaultHairColor.toLowerCase());
      const mini = window.CharacterRenderer.createPortrait(this, 0, -4, {
        characterId: ch.id,
        hairStyleId: ch.defaultHairStyle,
        hairColorHex: ch.defaultHairColor,
        hairHighlightHex: colorMeta ? colorMeta.highlight : '#FFFFFF',
        hairShadowHex: colorMeta ? colorMeta.shadow : '#3A1E3D',
        forceOutfit: 'spa_robe',
        animate: false,
        scale: 0.22
      });
      card.add(mini);

      const nameTxt = this.add.text(0, 46, ch.name, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#FFFFFF'
      }).setOrigin(0.5);
      card.add(nameTxt);

      const drawCard = (selected) => {
        bg.clear();
        bg.fillStyle(selected ? 0xff4da6 : 0x561a5b, 0.94);
        bg.fillRoundedRect(-68, -62, 136, 128, 24);
        bg.lineStyle(selected ? 4.5 : 2.5, selected ? 0xffe066 : 0xf6a2d2, 1);
        bg.strokeRoundedRect(-68, -62, 136, 128, 24);
      };
      drawCard(isSel);

      card.setSize(136, 128).setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.selectCharacter(ch.id);
        this.charCards.forEach(item => item.drawCard(item.id === ch.id));
        window.SalonUI.spawnSparkles(this, cx, cy - 8, 8);
        window.SalonUI.showToast(this, `${ch.name} selected!`, 188);
      });
      this.charCards.push({ id: ch.id, drawCard });
    });

    // Primary Full Story Makeover Button
    window.SalonUI.createGlossyButton(this, 360, 355, 620, 78, 'START COMPLETE MAKEOVER', {
      iconKey: 'ic_sparkle',
      fontSize: '26px',
      fillTop: 0xff77bd,
      fillBottom: 0xd91f7b
    }, () => {
      window.SalonAudio.playSparkle();
      this.scene.start('HomeSpaTutorialScene');
    });

    // 2-Column Activity Cards
    const activities = [
      { title: 'Home Spa', sub: 'Back & Massage', scene: 'HomeSpaBackScene', icon: 'tool_cleanser', doneKey: 'homeSpaBack', col: 0xff77b7 },
      { title: 'Facial Spa', sub: 'Mask & Glow', scene: 'FacialTreatmentScene', icon: 'tool_mask_brush', doneKey: 'facial', col: 0x62d5b4 },
      { title: 'Hair Salon', sub: 'Wash, Cut & Dry', scene: 'HairSalonScene', icon: 'tool_dryer', doneKey: 'hairSalon', col: 0x76b8ff },
      { title: 'Hair Makeover', sub: 'Colors & Styles', scene: 'HairMakeoverScene', icon: 'tool_dye_brush', doneKey: 'hairMakeover', col: 0xb77cff },
      { title: 'Style Gallery', sub: '12 Hairstyles', scene: 'HairstyleGridScene', icon: 'ic_crown', doneKey: 'hairstyleGrid', col: 0xff9f59 },
      { title: 'Makeup Studio', sub: 'Glam & Lips', scene: 'MakeupScene', icon: 'mk_lipstick', doneKey: 'makeup', col: 0xff5e8e },
      { title: 'Dress Up', sub: 'Gowns & Tiaras', scene: 'DressUpScene', icon: 'dress_princess', doneKey: 'dressUp', col: 0xc471ed },
      { title: 'Final Reveal', sub: 'Runway Look', scene: 'FinalResultScene', icon: 'ic_star', doneKey: 'dressUp', col: 0xffb347 }
    ];

    activities.forEach((act, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const ax = 190 + colIdx * 340;
      const ay = 495 + rowIdx * 182;

      const card = this.add.container(ax, ay);
      const g = this.add.graphics();
      g.fillStyle(0x28052e, 0.35);
      g.fillRoundedRect(-152, -74 + 6, 304, 152, 28);
      g.fillStyle(0xfff4fa, 0.96);
      g.fillRoundedRect(-152, -74, 304, 152, 28);
      g.lineStyle(4, act.col, 1);
      g.strokeRoundedRect(-152, -74, 304, 152, 28);
      card.add(g);

      const badge = this.add.graphics();
      badge.fillStyle(act.col, 0.22);
      badge.fillCircle(-88, 0, 44);
      card.add(badge);

      const ico = this.add.image(-88, 0, act.icon).setDisplaySize(68, 68);
      card.add(ico);

      card.add(this.add.text(-30, -18, act.title, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#4B1248'
      }).setOrigin(0, 0.5));

      card.add(this.add.text(-30, 18, act.sub, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '18px',
        color: '#8D4978'
      }).setOrigin(0, 0.5));

      if (window.GameState.completed[act.doneKey]) {
        const star = this.add.image(118, -42, 'ic_star').setDisplaySize(34, 34);
        card.add(star);
      }

      card.setSize(304, 152).setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => {
        window.SalonAudio.playClick();
        this.tweens.add({
          targets: card,
          scaleX: 0.95,
          scaleY: 0.95,
          duration: 80,
          yoyo: true,
          onComplete: () => this.scene.start(act.scene)
        });
      });
    });
  }
}
