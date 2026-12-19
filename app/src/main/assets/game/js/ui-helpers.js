window.SalonUI = {
  addBackground(scene, key) {
    const bg = scene.add.image(360, 640, key).setDisplaySize(720, 1280);
    return bg;
  },

  createGlossyButton(scene, x, y, w, h, label, options, onClick) {
    const opts = options || {};
    const fillTop = opts.fillTop || 0xff75b8;
    const fillBottom = opts.fillBottom || 0xe02581;
    const borderCol = opts.borderColor || 0xffffff;
    const textColor = opts.textColor || '#ffffff';
    const fontSize = opts.fontSize || '30px';

    const container = scene.add.container(x, y);
    const g = scene.add.graphics();

    // Soft drop shadow
    g.fillStyle(0x2a0728, 0.35);
    g.fillRoundedRect(-w / 2, -h / 2 + 7, w, h, h / 2);

    // Base fill (Canvas-safe two-tone glossy fill)
    g.fillStyle(fillBottom, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(fillTop, 0.92);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, h * 0.54, h * 0.27);

    // Top glossy highlight
    g.fillStyle(0xffffff, 0.28);
    g.fillRoundedRect(-w / 2 + 16, -h / 2 + 7, w - 32, h * 0.30, h * 0.15);

    // White border
    g.lineStyle(4, borderCol, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

    container.add(g);

    if (opts.centerIconKey) {
      const ico = scene.add.image(0, 0, opts.centerIconKey).setDisplaySize(opts.centerIconSize || 50, opts.centerIconSize || 50);
      container.add(ico);
      container.centerIcon = ico;
    } else if (opts.iconKey) {
      const ico = scene.add.image(-w / 2 + 44, 0, opts.iconKey).setDisplaySize(46, 46);
      container.add(ico);
    }

    const txt = scene.add.text(opts.iconKey && !opts.centerIconKey ? 18 : 0, 0, label, {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: fontSize,
      fontStyle: 'bold',
      color: textColor,
      align: 'center',
      stroke: '#540e39',
      strokeThickness: opts.noStroke ? 0 : 4
    }).setOrigin(0.5);
    container.add(txt);

    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      window.SalonAudio.playClick();
      scene.tweens.add({
        targets: container,
        scaleX: 0.94,
        scaleY: 0.94,
        duration: 80,
        yoyo: true,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (onClick) onClick();
        }
      });
    });

    container.labelObj = txt;
    return container;
  },

  createCircleIconButton(scene, x, y, radius, iconKey, bgColor, onClick, opts) {
    const o = opts || {};
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(0x280826, 0.35);
    g.fillCircle(0, 4, radius);
    g.fillStyle(bgColor || 0xff4da6, 1);
    g.fillCircle(0, 0, radius);
    g.lineStyle(3.5, o.borderColor || 0xffffff, 0.95);
    g.strokeCircle(0, 0, radius);
    c.add(g);

    if (iconKey) {
      const img = scene.add.image(0, 0, iconKey).setDisplaySize(radius * 1.45, radius * 1.45);
      c.add(img);
      c.iconImg = img;
    }

    const hit = o.hitSize || Math.max(64, radius * 2 + 12);
    c.setSize(hit, hit);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      window.SalonAudio.playClick();
      scene.tweens.add({
        targets: c,
        scaleX: 0.88,
        scaleY: 0.88,
        duration: 80,
        yoyo: true,
        onComplete: () => { if (onClick) onClick(); }
      });
    });
    return c;
  },

  createSpeechBubble(scene, x, y, w, h, text, avatarKey) {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();

    // Shadow
    g.fillStyle(0x631b53, 0.22);
    g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 28);

    // Card
    g.fillStyle(0xffffff, 0.95);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 28);
    g.lineStyle(3.5, 0xff92c8, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 28);

    // Little tail pointing down
    g.fillStyle(0xffffff, 0.95);
    g.fillTriangle(-14, h / 2 - 2, 14, h / 2 - 2, 0, h / 2 + 16);
    g.lineStyle(3.5, 0xff92c8, 1);
    g.lineBetween(-14, h / 2, 0, h / 2 + 16);
    g.lineBetween(14, h / 2, 0, h / 2 + 16);

    c.add(g);

    const textOffset = avatarKey ? 34 : 0;
    if (avatarKey) {
      const avBg = scene.add.graphics();
      avBg.fillStyle(0xffd6eb, 1);
      avBg.fillCircle(-w / 2 + 44, 0, 30);
      avBg.lineStyle(2.5, 0xff66aa, 1);
      avBg.strokeCircle(-w / 2 + 44, 0, 30);
      c.add(avBg);
      const av = scene.add.image(-w / 2 + 44, 0, avatarKey).setDisplaySize(54, 54);
      c.add(av);
    }

    const txt = scene.add.text(textOffset, 0, text, {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#5C1E4B',
      align: avatarKey ? 'left' : 'center',
      wordWrap: { width: w - (avatarKey ? 105 : 44) }
    }).setOrigin(0.5);
    c.add(txt);

    c.setText = (newText) => txt.setText(newText);
    return c;
  },

  createTopBar(scene, opts) {
    const o = opts || {};
    const bar = scene.add.container(0, 0);

    if (o.showBack) {
      const backBtn = this.createCircleIconButton(scene, 58, 72, 30, 'ic_back', 0x7a2b8f, () => {
        scene.scene.start(o.backScene || 'ActivityHubScene');
      });
      bar.add(backBtn);
    }

    if (o.title) {
      const pill = scene.add.graphics();
      pill.fillStyle(0x4a1248, 0.78);
      pill.fillRoundedRect(175, 44, 370, 56, 28);
      pill.lineStyle(2.5, 0xf8a1d1, 0.9);
      pill.strokeRoundedRect(175, 44, 370, 56, 28);
      bar.add(pill);

      const t = scene.add.text(360, 72, o.title, {
        fontFamily: 'Trebuchet MS, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#FFFFFF'
      }).setOrigin(0.5);
      bar.add(t);
    }

    if (o.showSound) {
      const sndKey = window.GameState.soundEnabled ? 'ic_sound_on' : 'ic_sound_off';
      const sndBtn = this.createCircleIconButton(scene, o.soundX || 128, 72, 28, sndKey, 0x462054, () => {
        const on = window.SalonAudio.toggleSound();
        if (sndBtn.iconImg) sndBtn.iconImg.setTexture(on ? 'ic_sound_on' : 'ic_sound_off');
      });
      bar.add(sndBtn);
    }

    if (o.showHome !== false) {
      const homeBtn = this.createCircleIconButton(scene, 658, 72, 32, 'ic_home', 0xff4da6, () => {
        scene.scene.start('MainMenuScene');
      });
      bar.add(homeBtn);
    }

    if (o.skipScene) {
      const skipBtn = this.createCircleIconButton(scene, 658, 154, 28, 'ic_skip', 0xff9f38, () => {
        scene.scene.start(o.skipScene);
      });
      bar.add(skipBtn);
    }

    return bar;
  },

  spawnSparkles(scene, x, y, count) {
    const n = count || 10;
    for (let i = 0; i < n; i++) {
      const sp = scene.add.image(
        x + Phaser.Math.Between(-90, 90),
        y + Phaser.Math.Between(-90, 90),
        'ic_sparkle'
      ).setDisplaySize(26, 26).setAlpha(0).setDepth(50);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(35, 95);

      scene.tweens.add({
        targets: sp,
        alpha: { from: 0, to: 1 },
        scale: { from: 0.3, to: Phaser.Math.FloatBetween(0.7, 1.3) },
        x: sp.x + Math.cos(angle) * dist,
        y: sp.y + Math.sin(angle) * dist,
        angle: Phaser.Math.Between(-90, 90),
        duration: Phaser.Math.Between(420, 720),
        ease: 'Cubic.easeOut',
        onComplete: () => {
          scene.tweens.add({
            targets: sp,
            alpha: 0,
            duration: 240,
            onComplete: () => sp.destroy()
          });
        }
      });
    }
  },

  spawnBubblePop(scene, x, y, colorHex, count) {
    const n = count || 5;
    const col = colorHex || 0xffffff;
    for (let i = 0; i < n; i++) {
      const r = Phaser.Math.Between(6, 14);
      const b = scene.add.circle(
        x + Phaser.Math.Between(-24, 24),
        y + Phaser.Math.Between(-16, 16),
        r,
        col,
        0.55
      ).setStrokeStyle(2, 0xffffff, 0.85).setDepth(45);

      scene.tweens.add({
        targets: b,
        y: b.y - Phaser.Math.Between(28, 65),
        x: b.x + Phaser.Math.Between(-20, 20),
        scale: { from: 0.7, to: 1.25 },
        alpha: { from: 0.8, to: 0 },
        duration: Phaser.Math.Between(420, 700),
        ease: 'Sine.easeOut',
        onComplete: () => b.destroy()
      });
    }
  },

  showToast(scene, text, y) {
    const ty = y || 260;
    const c = scene.add.container(360, ty).setDepth(150);
    const w = Math.min(560, Math.max(240, text.length * 14 + 54));
    const bg = scene.add.graphics();
    bg.fillStyle(0x3a0c35, 0.94);
    bg.fillRoundedRect(-w / 2, -26, w, 52, 26);
    bg.lineStyle(3, 0xffe066, 1);
    bg.strokeRoundedRect(-w / 2, -26, w, 52, 26);
    c.add(bg);
    c.add(scene.add.text(0, 0, text, {
      fontFamily: 'Trebuchet MS, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#FFFFFF'
    }).setOrigin(0.5));
    c.setAlpha(0).setScale(0.85);
    scene.tweens.add({
      targets: c,
      alpha: 1,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
      onComplete: () => {
        scene.time.delayedCall(1200, () => {
          if (!c.active) return;
          scene.tweens.add({
            targets: c,
            alpha: 0,
            y: ty - 18,
            duration: 240,
            onComplete: () => c.destroy()
          });
        });
      }
    });
  }
};
