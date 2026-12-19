class DressUpScene extends Phaser.Scene {
  constructor() {
    super('DressUpScene');
  }

  create() {
    window.SalonUI.addBackground(this, 'bg_main_menu');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'MakeupScene',
      showSound: true,
      title: 'ROYAL DRESS UP'
    });

    const ch = window.GameState.getCharacter();
    this.portrait = window.CharacterRenderer.createPortrait(this, 360, 390, {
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

    this.cats = [
      { key: 'dresses', stateKey: 'dress', label: 'Dresses', icon: 'dress_princess' },
      { key: 'tiaras', stateKey: 'tiara', label: 'Tiaras', icon: 'tiara_gold' },
      { key: 'necklaces', stateKey: 'necklace', label: 'Necklace', icon: 'necklace_pearl' },
      { key: 'earrings', stateKey: 'earrings', label: 'Earrings', icon: 'earrings_gem' },
      { key: 'shoes', stateKey: 'shoes', label: 'Shoes', icon: 'shoes_heels' }
    ];
    this.activeCat = this.cats[0];

    const tabBg = this.add.graphics();
    tabBg.fillStyle(0x461243, 0.92);
    tabBg.fillRoundedRect(24, 835, 672, 112, 28);
    tabBg.lineStyle(3, 0xffd166, 0.9);
    tabBg.strokeRoundedRect(24, 835, 672, 112, 28);

    this.tabRings = [];
    this.cats.forEach((c, idx) => {
      const tx = 92 + idx * 134;
      const ty = 890;
      const ring = this.add.graphics();
      this.tabRings.push({ ring, key: c.key, tx, ty });

      this.add.image(tx, ty - 10, c.icon).setDisplaySize(54, 54);
      this.add.text(tx, ty + 32, c.label, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#FFFFFF'
      }).setOrigin(0.5);

      const hit = this.add.rectangle(tx, ty, 118, 94, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        window.SalonAudio.playClick();
        this.activeCat = c;
        this.renderOptions();
      });
    });

    this.optionsCont = this.add.container(0, 0);

    // Randomize + Finish Buttons
    window.SalonUI.createGlossyButton(this, 185, 1175, 250, 82, 'RANDOMIZE', {
      fontSize: '23px',
      fillTop: 0x6dd5fa,
      fillBottom: 0x2980b9
    }, () => {
      window.SalonAudio.playSparkle();
      this.cats.forEach(c => {
        const list = window.SALON_DATA.OUTFITS[c.key];
        window.GameState.outfit[c.stateKey] = Phaser.Utils.Array.GetRandom(list).id;
      });
      window.GameState.save();
      this.portrait.refresh({ outfit: window.GameState.outfit });
      window.SalonUI.spawnSparkles(this, 360, 500, 14);
      this.renderOptions();
    });

    window.SalonUI.createGlossyButton(this, 500, 1175, 330, 82, 'FINAL REVEAL', {
      iconKey: 'ic_crown',
      fontSize: '25px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.dressUp = true;
      window.GameState.saveLookToGallery();
      window.SalonAudio.playComplete();
      if (window.SalonAds) {
        window.SalonAds.showInterstitial(() => this.scene.start('FinalResultScene'));
      } else {
        this.scene.start('FinalResultScene');
      }
    });

    this.renderOptions();
  }

  renderOptions() {
    this.tabRings.forEach(t => {
      t.ring.clear();
      if (t.key === this.activeCat.key) {
        t.ring.fillStyle(0xff4da6, 0.55);
        t.ring.fillRoundedRect(t.tx - 54, t.ty - 44, 108, 88, 20);
        t.ring.lineStyle(3, 0xffe066, 1);
        t.ring.strokeRoundedRect(t.tx - 54, t.ty - 44, 108, 88, 20);
      }
    });

    this.optionsCont.removeAll(true);
    const items = window.SALON_DATA.OUTFITS[this.activeCat.key] || [];
    const spacing = Math.min(130, 620 / items.length);
    const startX = 360 - ((items.length - 1) * spacing) / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.94);
    panel.fillRoundedRect(24, 965, 672, 145, 28);
    panel.lineStyle(3, 0xffd166, 1);
    panel.strokeRoundedRect(24, 965, 672, 145, 28);
    this.optionsCont.add(panel);

    items.forEach((opt, i) => {
      const ox = startX + i * spacing;
      const oy = 1038;
      const stateKey = this.activeCat.stateKey;
      const isSel = window.GameState.outfit[stateKey] === opt.id;

      const c = this.add.container(ox, oy);
      const colHex = opt.primary || opt.color || '#E9DCE6';
      const circ = this.add.circle(0, -14, 34, parseInt(colHex.replace('#', ''), 16))
        .setStrokeStyle(isSel ? 5 : 3, isSel ? 0xff4da6 : 0xb97cff);
      c.add(circ);

      if (opt.id === 'none') {
        c.add(this.add.text(0, -14, 'OFF', { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#5C1E4B' }).setOrigin(0.5));
      }

      c.add(this.add.text(0, 38, opt.name, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#5C1E4B'
      }).setOrigin(0.5));

      c.setSize(114, 120).setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.outfit[stateKey] = opt.id;
        window.GameState.save();
        this.portrait.refresh({ outfit: window.GameState.outfit });
        window.SalonUI.spawnSparkles(this, 360, 520, 8);
        this.renderOptions();
      });

      this.optionsCont.add(c);
    });
  }
}
