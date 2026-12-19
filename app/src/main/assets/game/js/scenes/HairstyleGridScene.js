class HairstyleGridScene extends Phaser.Scene {
  constructor() {
    super('HairstyleGridScene');
  }

  create() {
    // Matches Ref #6: Full purple-pink bokeh background with 2-column grid of ornate cards
    window.SalonUI.addBackground(this, 'bg_grid_purple');
    window.SalonUI.createTopBar(this, {
      showBack: true,
      backScene: 'HairMakeoverScene',
      showSound: true,
      title: '12 HAIRSTYLES'
    });

    this.page = 0; // Page 0: styles 0..5, Page 1: styles 6..11 (6 cards per page in 2-col x 3-row grid like Ref #6)
    this.gridCont = this.add.container(0, 0);

    // Mini Live Character Preview Header
    const headCard = this.add.graphics();
    headCard.fillStyle(0xffffff, 0.94);
    headCard.fillRoundedRect(46, 122, 628, 122, 30);
    headCard.lineStyle(4, 0xffd166, 1);
    headCard.strokeRoundedRect(46, 122, 628, 122, 30);

    this.previewPortrait = window.CharacterRenderer.createPortrait(this, 122, 192, {
      characterId: window.GameState.characterId,
      hairStyleId: window.GameState.hairStyleId,
      hairColorHex: window.GameState.hairColorHex,
      hairHighlightHex: window.GameState.hairHighlightHex,
      hairShadowHex: window.GameState.hairShadowHex,
      forceOutfit: 'spa_robe',
      animate: false,
      scale: 0.24
    });

    this.selTitle = this.add.text(200, 165, '', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#5C1E4B'
    }).setOrigin(0, 0.5);

    this.add.text(200, 202, 'Tap any card below to preview & select!', {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '18px',
      color: '#914378'
    }).setOrigin(0, 0.5);

    const switchBtn = window.SalonUI.createGlossyButton(this, 594, 183, 134, 52, 'NEXT\nFACE', {
      fontSize: '14px',
      fillTop: 0xff75b8,
      fillBottom: 0xd91f7b
    }, () => {
      const chars = window.SALON_DATA.CHARACTERS;
      const curIdx = chars.findIndex(c => c.id === window.GameState.characterId);
      const next = chars[(curIdx + 1) % chars.length];
      window.GameState.characterId = next.id;
      window.GameState.save();
      this.previewPortrait.refresh({ characterId: next.id });
      window.SalonUI.showToast(this, `Model: ${next.name}`, 275);
      this.renderGrid();
    });
    switchBtn.setDepth(20);

    // Page toggle pill
    this.pageBtn = window.SalonUI.createGlossyButton(this, 205, 1175, 250, 76, 'PAGE 1 / 2  ▸', {
      fontSize: '21px',
      fillTop: 0x9b5de5,
      fillBottom: 0x6226b5
    }, () => {
      this.page = this.page === 0 ? 1 : 0;
      this.pageBtn.labelObj.setText(this.page === 0 ? 'PAGE 1 / 2  ▸' : '◂  PAGE 2 / 2');
      this.renderGrid();
    });

    // Confirm Selection -> Makeup
    window.SalonUI.createGlossyButton(this, 515, 1175, 260, 76, 'CONFIRM LOOK', {
      fontSize: '22px',
      fillTop: 0xff75b8,
      fillBottom: 0xe02581
    }, () => {
      window.GameState.completed.hairstyleGrid = true;
      window.GameState.save();
      window.SalonAudio.playComplete();
      this.scene.start('MakeupScene');
    });

    this.renderGrid();
  }

  renderGrid() {
    this.gridCont.removeAll(true);
    const styles = window.SALON_DATA.HAIR_STYLES;
    const colors = window.SALON_DATA.HAIR_COLORS;
    const startIdx = this.page * 6;
    const slice = styles.slice(startIdx, startIdx + 6);

    const curStyle = window.SALON_DATA.HAIR_STYLES.find(s => s.id === window.GameState.hairStyleId);
    this.selTitle.setText('Selected: ' + (curStyle ? curStyle.name : 'Princess Waves'));

    slice.forEach((st, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const cx = 195 + colIdx * 330;
      const cy = 390 + rowIdx * 280;

      const cardColor = colors[(startIdx + idx) % colors.length];
      const isSelected = window.GameState.hairStyleId === st.id;

      const card = this.add.container(cx, cy);
      const g = this.add.graphics();
      g.fillStyle(0x28052e, 0.35);
      g.fillRoundedRect(-142, -122 + 7, 284, 248, 34);
      g.fillStyle(0xfff4fb, 0.98);
      g.fillRoundedRect(-142, -122, 284, 248, 34);
      g.lineStyle(isSelected ? 7 : 4, isSelected ? 0xffe066 : 0xff92c8, 1);
      g.strokeRoundedRect(-142, -122, 284, 248, 34);
      card.add(g);

      const innerBg = this.add.graphics();
      innerBg.fillStyle(0xffe1f0, 0.85);
      innerBg.fillRoundedRect(-124, -104, 248, 174, 24);
      card.add(innerBg);

      const mini = window.CharacterRenderer.createPortrait(this, 0, -24, {
        characterId: window.GameState.characterId,
        hairStyleId: st.id,
        hairColorHex: cardColor.hex,
        hairHighlightHex: cardColor.highlight,
        hairShadowHex: cardColor.shadow,
        forceOutfit: 'princess_pink',
        animate: false,
        scale: 0.42
      });
      card.add(mini);

      card.add(this.add.circle(-98, 96, 11, parseInt(cardColor.hex.replace('#', ''), 16)).setStrokeStyle(2.5, 0x521545, 0.4));

      card.add(this.add.text(10, 96, st.name, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#521545'
      }).setOrigin(0.5));

      // Small selection indicator badge (Ref #6)
      const badgeG = this.add.graphics();
      badgeG.fillStyle(isSelected ? 0x4cd964 : 0xff82bc, 1);
      badgeG.fillCircle(108, -90, 20);
      badgeG.lineStyle(3, 0xffffff, 1);
      badgeG.strokeCircle(108, -90, 20);
      card.add(badgeG);

      if (isSelected) {
        card.add(this.add.image(108, -90, 'ic_check').setDisplaySize(24, 24));
      } else {
        card.add(this.add.image(108, -90, 'ic_sparkle').setDisplaySize(22, 22));
      }

      card.setSize(284, 248).setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => {
        window.SalonAudio.playSparkle();
        window.GameState.hairStyleId = st.id;
        window.GameState.setHairColor(cardColor.hex);
        this.previewPortrait.refresh({
          hairStyleId: st.id,
          hairColorHex: cardColor.hex,
          hairHighlightHex: cardColor.highlight,
          hairShadowHex: cardColor.shadow
        });
        window.SalonUI.spawnSparkles(this, cx, cy, 10);
        this.renderGrid();
      });

      this.gridCont.add(card);
    });
  }
}
