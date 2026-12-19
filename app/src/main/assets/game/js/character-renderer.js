window.CharacterRenderer = {
  _hexToInt(hex) {
    if (!hex) return 0xffffff;
    return parseInt(hex.replace('#', ''), 16);
  },

  _shadeHex(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + Math.round(2.55 * percent)));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(2.55 * percent)));
    const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(2.55 * percent)));
    return (r << 16) | (g << 8) | b;
  },

  _quadTo(g, x0, y0, cx, cy, x1, y1, steps) {
    const n = steps || 12;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const mt = 1 - t;
      const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      g.lineTo(x, y);
    }
  },

  createPortrait(scene, x, y, options) {
    const opts = options || {};
    const container = scene.add.container(x, y);
    container.setScale(opts.scale || 1);

    const state = Object.assign({
      characterId: window.GameState.characterId,
      hairStyleId: window.GameState.hairStyleId,
      hairColorHex: window.GameState.hairColorHex,
      hairHighlightHex: window.GameState.hairHighlightHex,
      hairShadowHex: window.GameState.hairShadowHex,
      towelMode: false,
      spaMaskMode: false,
      fullBody: false,
      forceOutfit: null,
      makeup: Object.assign({}, window.GameState.makeup),
      outfit: Object.assign({}, window.GameState.outfit),
      animate: opts.animate !== false
    }, opts);

    const backHairG = scene.add.graphics();
    const bodyG = scene.add.graphics();
    const faceG = scene.add.graphics();
    const maskOverlayG = scene.add.graphics();
    const eyesOpenG = scene.add.graphics();
    const eyesBlinkG = scene.add.graphics();
    const frontHairG = scene.add.graphics();
    const accG = scene.add.graphics();

    container.add([backHairG, bodyG, faceG, maskOverlayG, eyesOpenG, eyesBlinkG, frontHairG, accG]);
    eyesBlinkG.setVisible(false);

    function drawHairBack(g, styleId, baseCol, hiCol, shCol) {
      g.clear();
      if (state.towelMode) return;

      // Soft hair shadow backdrop
      g.fillStyle(shCol, 0.95);
      if (styleId === 'long_straight' || styleId === 'side_sweep') {
        g.fillRoundedRect(-176, -155, 352, 465, 130);
        g.fillStyle(baseCol, 1);
        g.fillRoundedRect(-166, -162, 332, 462, 125);
        // Glossy vertical strand highlights
        g.fillStyle(hiCol, 0.42);
        g.fillRoundedRect(-142, -90, 28, 360, 14);
        g.fillRoundedRect(-96, -80, 22, 350, 11);
        g.fillRoundedRect(74, -80, 22, 350, 11);
        g.fillRoundedRect(114, -90, 28, 360, 14);
      } else if (styleId === 'princess_waves' || styleId === 'half_up_crown') {
        // Wavy voluminous silhouette
        for (let i = -3; i <= 3; i++) {
          const wx = i * 44;
          const wy = 40 + Math.abs(i) * 14;
          g.fillStyle(shCol, 1);
          g.fillCircle(wx, wy + 135, 76);
          g.fillCircle(wx * 0.95, wy + 30, 78);
        }
        g.fillStyle(baseCol, 1);
        g.fillRoundedRect(-165, -155, 330, 340, 120);
        for (let i = -2; i <= 2; i++) {
          g.fillCircle(i * 58, 175, 68);
          g.fillCircle(i * 64, 95, 64);
        }
        g.fillStyle(hiCol, 0.45);
        g.fillEllipse(-115, 70, 36, 170);
        g.fillEllipse(115, 70, 36, 170);
        g.fillEllipse(-90, 195, 32, 110);
        g.fillEllipse(90, 195, 32, 110);
      } else if (styleId === 'twin_braids') {
        // Braids hanging over left and right
        g.fillStyle(baseCol, 1);
        g.fillRoundedRect(-130, -145, 260, 190, 100);
        [-115, 115].forEach(bx => {
          for (let seg = 0; seg < 6; seg++) {
            const sy = 40 + seg * 38;
            const sw = 38 - seg * 2.5;
            g.fillStyle(shCol, 1);
            g.fillEllipse(bx, sy + 4, sw * 2, 46);
            g.fillStyle(baseCol, 1);
            g.fillEllipse(bx, sy, sw * 1.8, 42);
            g.fillStyle(hiCol, 0.45);
            g.fillEllipse(bx - 6, sy - 6, sw * 0.8, 18);
          }
          // Hair ties
          g.fillStyle(0xff66aa, 1);
          g.fillRoundedRect(bx - 16, 255, 32, 14, 7);
        });
      } else if (styleId === 'bouncy_curls' || styleId === 'curly_afro') {
        const rad = styleId === 'curly_afro' ? 85 : 68;
        const pts = [
          [-145, -70], [145, -70], [-165, 20], [165, 20],
          [-155, 110], [155, 110], [-125, 195], [125, 195],
          [-80, -145], [80, -145], [0, -165]
        ];
        pts.forEach(([px, py]) => {
          g.fillStyle(shCol, 1);
          g.fillCircle(px, py + 6, rad);
          g.fillStyle(baseCol, 1);
          g.fillCircle(px, py, rad - 6);
          g.fillStyle(hiCol, 0.35);
          g.fillCircle(px - 10, py - 12, rad * 0.42);
        });
      } else if (styleId === 'fluffy_lob' || styleId === 'french_bob') {
        const len = styleId === 'fluffy_lob' ? 245 : 195;
        g.fillStyle(shCol, 1);
        g.fillRoundedRect(-156, -150, 312, len + 18, 110);
        g.fillStyle(baseCol, 1);
        g.fillRoundedRect(-148, -156, 296, len, 105);
        g.fillStyle(hiCol, 0.42);
        g.fillEllipse(-105, 15, 28, len * 0.45);
        g.fillEllipse(105, 15, 28, len * 0.45);
      } else if (styleId === 'high_ponytail') {
        // Flowing ponytail sweep behind head
        g.fillStyle(shCol, 1);
        g.fillEllipse(75, -40, 175, 280);
        g.fillStyle(baseCol, 1);
        g.fillEllipse(78, -50, 160, 270);
        g.fillEllipse(105, 110, 130, 210);
        g.fillStyle(hiCol, 0.48);
        g.fillEllipse(85, -35, 50, 180);
        // Crown base
        g.fillStyle(baseCol, 1);
        g.fillCircle(0, -45, 124);
      } else if (styleId === 'top_knot_bun') {
        g.fillStyle(shCol, 1);
        g.fillCircle(0, -182, 74);
        g.fillStyle(baseCol, 1);
        g.fillCircle(0, -188, 68);
        g.fillStyle(hiCol, 0.45);
        g.fillEllipse(-16, -206, 54, 28);
        g.fillStyle(baseCol, 1);
        g.fillCircle(0, -42, 122);
      } else if (styleId === 'space_buns') {
        [-115, 115].forEach(bx => {
          g.fillStyle(shCol, 1);
          g.fillCircle(bx, -145, 62);
          g.fillStyle(baseCol, 1);
          g.fillCircle(bx, -150, 56);
          g.fillStyle(hiCol, 0.45);
          g.fillEllipse(bx - 12, -166, 40, 22);
        });
        g.fillStyle(baseCol, 1);
        g.fillCircle(0, -35, 124);
      }
    }

    function drawBody(g, ch, outfitObj) {
      g.clear();
      const skinCol = selfHex(ch.skin);
      const skinSh = selfHex(ch.skinShadow);
      const dressId = state.forceOutfit || outfitObj.dress || 'princess_pink';
      const dressData = window.SALON_DATA.OUTFITS.dresses.find(d => d.id === dressId) || window.SALON_DATA.OUTFITS.dresses[0];

      // Neck & shoulders
      g.fillStyle(skinSh, 1);
      g.fillRoundedRect(-36, 78, 72, 90, 26);
      g.fillStyle(skinCol, 1);
      g.fillRoundedRect(-32, 78, 64, 86, 24);
      g.fillEllipse(0, 170, 245, 108);

      // Chin shadow on neck
      g.fillStyle(skinSh, 0.55);
      g.fillEllipse(0, 96, 68, 28);

      const dPri = selfHex(dressData.primary);
      const dAcc = selfHex(dressData.accent);
      const dTrim = selfHex(dressData.trim);

      if (dressId === 'spa_robe') {
        // White spa robe with V-neck lapels (Ref #3 & #4)
        g.fillStyle(0xe8eef6, 1);
        g.fillRoundedRect(-142, 138, 284, 210, 58);
        g.fillStyle(0xffffff, 1);
        g.fillRoundedRect(-134, 142, 268, 206, 52);
        // V neckline
        g.fillStyle(skinCol, 1);
        g.fillTriangle(-44, 136, 44, 136, 0, 224);
        // Robe collar lapels
        g.fillStyle(0xf5f8fc, 1);
        g.lineStyle(3, 0xd8e2f0, 1);
        g.fillTriangle(-58, 134, -22, 134, 0, 232);
        g.strokeTriangle(-58, 134, -22, 134, 0, 232);
        g.fillTriangle(58, 134, 22, 134, 0, 232);
        g.strokeTriangle(58, 134, 22, 134, 0, 232);
      } else {
        // Glamorous ballgown / dress (Ref #2)
        // Puffy off-shoulder / cap sleeves
        g.fillStyle(dAcc, 1);
        g.fillEllipse(-114, 168, 86, 52);
        g.fillEllipse(114, 168, 86, 52);
        // Bodice
        g.fillStyle(dPri, 1);
        g.fillRoundedRect(-92, 146, 184, 135, 36);
        // Sweetheart neckline curve
        g.fillStyle(skinCol, 1);
        g.fillEllipse(0, 148, 92, 34);
        // Skirt flare
        g.fillStyle(dPri, 1);
        g.fillTriangle(-86, 250, 86, 250, 195, 365);
        g.fillTriangle(-86, 250, 86, 250, -195, 365);
        g.fillRect(-130, 250, 260, 115);
        // Gold / accent bodice filigree
        g.lineStyle(4, dTrim, 0.95);
        g.strokeRoundedRect(-52, 166, 104, 72, 22);
        g.fillStyle(dTrim, 1);
        g.fillCircle(0, 174, 8);
        g.fillStyle(dAcc, 0.5);
        g.fillEllipse(-45, 305, 58, 88);
        g.fillEllipse(45, 305, 58, 88);
      }

      // Full-body skirt hem, legs, and selectable shoes for Dress Up & Final Reveal
      if (state.fullBody) {
        if (dressId !== 'spa_robe') {
          g.fillStyle(dPri, 1);
          g.fillRoundedRect(-175, 330, 350, 95, 42);
          g.fillStyle(dTrim, 0.9);
          g.fillRoundedRect(-165, 405, 330, 12, 6);
        }
        // Legs
        g.fillStyle(skinSh, 1);
        g.fillRoundedRect(-52, 400, 36, 130, 16);
        g.fillRoundedRect(16, 400, 36, 130, 16);
        g.fillStyle(skinCol, 1);
        g.fillRoundedRect(-49, 400, 30, 126, 14);
        g.fillRoundedRect(19, 400, 30, 126, 14);

        const shoeId = outfitObj.shoes || 'pink_heels';
        const shoeData = window.SALON_DATA.OUTFITS.shoes.find(s => s.id === shoeId) || window.SALON_DATA.OUTFITS.shoes[0];
        const sCol = selfHex(shoeData.color);
        [-34, 34].forEach((sx) => {
          if (shoeId === 'slippers') {
            // Fluffy spa slippers
            g.fillStyle(sCol, 1);
            g.fillEllipse(sx, 535, 56, 30);
            g.fillStyle(0xffffff, 0.85);
            g.fillEllipse(sx, 526, 38, 18);
          } else {
            // Glamorous heels with ankle strap & glossy toe highlight
            g.fillStyle(sCol, 1);
            g.fillEllipse(sx, 538, 50, 26);
            g.fillRoundedRect(sx - 18, 512, 36, 10, 5);
            g.fillStyle(0xffffff, 0.45);
            g.fillEllipse(sx - 6, 532, 18, 7);
            g.lineStyle(2.5, 0xffffff, 0.8);
            g.strokeEllipse(sx, 538, 50, 26);
          }
        });
      }

      // Necklace
      const neckData = window.SALON_DATA.OUTFITS.necklaces.find(n => n.id === outfitObj.necklace);
      if (neckData && neckData.color && dressId !== 'spa_robe') {
        const ncol = selfHex(neckData.color);
        const ngem = selfHex(neckData.gem);
        g.lineStyle(5, ncol, 1);
        g.beginPath();
        g.arc(0, 112, 46, 0.25, Math.PI - 0.25, false);
        g.strokePath();
        g.fillStyle(ngem, 1);
        g.fillCircle(0, 160, 9);
        g.lineStyle(2, 0xffffff, 0.9);
        g.strokeCircle(0, 160, 9);
      }
    }

    function drawFace(g, ch, mk) {
      g.clear();
      const foundOpt = window.SALON_DATA.MAKEUP.foundation.find(f => f.id === mk.foundation);
      const skinCol = selfHex(ch.skin);
      const skinSh = selfHex(ch.skinShadow);
      const id = ch.id || 'diana';

      // Distinct face proportions for all 4 models
      const faceShape = {
        diana: { w: 214, h: 242, earY: 0, jawH: 250, browColor: 0x5c3468, browStyle: 'royal', lipScale: 1.0, noseW: 16, cheekGlow: true },
        aria:  { w: 204, h: 248, earY: -2, jawH: 256, browColor: 0x24120c, browStyle: 'glam',  lipScale: 1.22, noseW: 19, cheekGlow: true },
        luna:  { w: 222, h: 240, earY: 2, jawH: 248, browColor: 0x7c3416, browStyle: 'soft',  lipScale: 1.08, noseW: 18, freckles: true },
        maya:  { w: 224, h: 234, earY: 4, jawH: 242, browColor: 0x4f304b, browStyle: 'sweet', lipScale: 0.9,  noseW: 14, dimples: true }
      }[id] || { w: 214, h: 242, earY: 0, jawH: 250, browColor: 0x3b1f18, browStyle: 'royal', lipScale: 1.0, noseW: 16 };

      const earX = faceShape.w / 2 + 7;

      // Ears
      g.fillStyle(skinSh, 1);
      g.fillEllipse(-earX, faceShape.earY, 26, 42);
      g.fillEllipse(earX, faceShape.earY, 26, 42);
      g.fillStyle(skinCol, 1);
      g.fillEllipse(-(earX - 2), faceShape.earY, 20, 34);
      g.fillEllipse(earX - 2, faceShape.earY, 20, 34);

      // Head / Jawline contour
      g.fillStyle(skinSh, 1);
      g.fillEllipse(0, -14, faceShape.w + 8, faceShape.jawH);
      g.fillStyle(skinCol, 1);
      g.fillEllipse(0, -17, faceShape.w, faceShape.h);

      // Subtle chin softening & clear forehead highlight
      g.fillStyle(0xffffff, 0.14);
      g.fillEllipse(0, -68, faceShape.w * 0.48, 34);

      // Foundation luminous glow overlay
      if (foundOpt && foundOpt.color) {
        g.fillStyle(selfHex(foundOpt.color), 0.24);
        g.fillEllipse(0, -15, faceShape.w - 14, faceShape.h - 14);
      }

      // Natural soft cheek blush or chosen blush
      const blushOpt = window.SALON_DATA.MAKEUP.blush.find(b => b.id === mk.blush);
      const blushCol = blushOpt && blushOpt.color ? selfHex(blushOpt.color) : (id === 'luna' ? 0xf59472 : 0xf48fb1);
      const blushAlpha = blushOpt && blushOpt.color ? 0.54 : (id === 'maya' ? 0.34 : 0.24);
      g.fillStyle(blushCol, blushAlpha);
      g.fillEllipse(-62, 22, 50, 26);
      g.fillEllipse(62, 22, 50, 26);

      // Radiant cheekbone highlight (Diana & Aria)
      if (faceShape.cheekGlow) {
        g.fillStyle(0xffffff, 0.22);
        g.fillEllipse(-60, 12, 28, 8);
        g.fillEllipse(60, 12, 28, 8);
      }

      // Sun-kissed freckles (Luna)
      if (faceShape.freckles) {
        g.fillStyle(0x7c3e26, 0.58);
        [[-64, 15], [-52, 20], [-42, 16], [-58, 26], [64, 15], [52, 20], [42, 16], [58, 26], [-8, 13], [8, 13]].forEach(([fx, fy]) => {
          g.fillCircle(fx, fy, 2.4);
        });
      }

      // Cute cheek dimples (Maya)
      if (faceShape.dimples) {
        g.lineStyle(2.5, skinSh, 0.72);
        g.beginPath();
        g.arc(-44, 48, 8, -0.6, 0.8, false);
        g.strokePath();
        g.beginPath();
        g.arc(44, 48, 8, Math.PI - 0.8, Math.PI + 0.6, false);
        g.strokePath();
      }

      // Cute distinct nose
      g.fillStyle(skinSh, 0.68);
      g.fillEllipse(0, 18, faceShape.noseW, 9.5);
      g.fillStyle(0xffffff, 0.32);
      g.fillCircle(-2.5, 14.5, 3);

      // Distinct eyebrows per model
      const browCol = faceShape.browColor;
      const thick = faceShape.browStyle === 'glam' ? 6.5 : (faceShape.browStyle === 'sweet' ? 4.5 : 5.5);
      const peakY = faceShape.browStyle === 'glam' ? -68 : (faceShape.browStyle === 'sweet' ? -56 : -62);
      const outerY = faceShape.browStyle === 'glam' ? -44 : -48;
      g.lineStyle(thick, browCol, 0.94);
      g.beginPath();
      g.moveTo(-74, outerY);
      window.CharacterRenderer._quadTo(g, -74, outerY, -48, peakY, -22, -48, 10);
      g.strokePath();
      g.beginPath();
      g.moveTo(22, -48);
      window.CharacterRenderer._quadTo(g, 22, -48, 48, peakY, 74, outerY, 10);
      g.strokePath();

      // Lips / Lipstick with distinct fullness & smile per model
      const lipOpt = window.SALON_DATA.MAKEUP.lipstick.find(l => l.id === mk.lipstick);
      const lipCol = lipOpt && lipOpt.color ? selfHex(lipOpt.color) : selfHex(ch.lipNatural);
      const ls = faceShape.lipScale;
      const lipW = (id === 'luna' ? 46 : 42) * ls;
      g.fillStyle(lipCol, 1);
      g.fillEllipse(-11 * ls, 51, 26 * ls, 12.5 * ls);
      g.fillEllipse(11 * ls, 51, 26 * ls, 12.5 * ls);
      g.fillEllipse(0, 58 + (ls - 1) * 3, lipW, 16 * ls);
      // Smile line + teeth glint + glossy lower lip highlight
      g.fillStyle(0xffffff, 0.88);
      g.fillEllipse(0, 54, 24 * ls, 5);
      g.fillStyle(0xffffff, 0.55);
      g.fillEllipse(6 * ls, 61 + (ls - 1) * 2, 16 * ls, 4.5);
    }

    function drawMaskOverlay(g) {
      g.clear();
      if (!state.spaMaskMode) return;
      // Soft translucent soothing green mask keeping eyes, brows, nose tip & smile clearly visible
      g.fillStyle(0x7be088, 0.62);
      g.fillEllipse(0, -90, 166, 38);
      g.fillEllipse(-70, 26, 56, 50);
      g.fillEllipse(70, 26, 56, 50);
      g.fillEllipse(0, 86, 72, 24);
      g.fillStyle(0xd4ffe0, 0.36);
      g.fillEllipse(-30, -94, 42, 10);
      g.fillEllipse(-72, 22, 18, 22);
      g.fillEllipse(72, 22, 18, 22);
    }

    function drawEyes(openG, blinkG, ch, mk) {
      openG.clear();
      blinkG.clear();

      const id = ch.id || 'diana';
      const eyeCfg = {
        diana: { w: 49, h: 36, iris: 15.8, wing: false, spark: 2 },
        aria:  { w: 54, h: 39, iris: 17.0, wing: true,  spark: 3 },
        luna:  { w: 50, h: 37, iris: 16.0, wing: false, spark: 2 },
        maya:  { w: 52, h: 43, iris: 18.2, wing: false, spark: 3 }
      }[id] || { w: 48, h: 36, iris: 15.5, wing: false, spark: 2 };

      const eyeCol = selfHex(ch.eyeColor);
      const shadowOpt = window.SALON_DATA.MAKEUP.eyeshadow.find(e => e.id === mk.eyeshadow);
      const linerOpt = window.SALON_DATA.MAKEUP.eyeliner.find(e => e.id === mk.eyeliner);
      const mascOpt = window.SALON_DATA.MAKEUP.mascara.find(m => m.id === mk.mascara);
      const lashBoost = mascOpt ? mascOpt.level : 0;

      [-48, 48].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;

        // Eyeshadow
        if (shadowOpt && shadowOpt.color) {
          openG.fillStyle(selfHex(shadowOpt.color), 0.54);
          openG.fillEllipse(ex, -20, eyeCfg.w + 12, eyeCfg.h + 2);
        }

        // Sclera (white of eye)
        openG.fillStyle(0xffffff, 1);
        openG.fillEllipse(ex, -14, eyeCfg.w, eyeCfg.h);

        // Iris with rich concentric ring depth
        openG.fillStyle(0x21121c, 0.48);
        openG.fillCircle(ex, -14, eyeCfg.iris + 1.5);
        openG.fillStyle(eyeCol, 1);
        openG.fillCircle(ex, -14, eyeCfg.iris);
        openG.fillStyle(0xffffff, 0.22);
        openG.fillEllipse(ex, -8, eyeCfg.iris * 1.25, 9);

        // Pupil
        openG.fillStyle(0x180e16, 1);
        openG.fillCircle(ex, -14, eyeCfg.iris * 0.52);

        // Catchlights (sparkly anime/cartoon eyes)
        openG.fillStyle(0xffffff, 0.98);
        openG.fillCircle(ex - 5, -20, 5.4);
        openG.fillCircle(ex + 5, -9, 2.7);
        if (eyeCfg.spark >= 3) {
          openG.fillCircle(ex - 9, -12, 2.1);
        }

        // Eyeliner & upper lash curve
        const linerCol = linerOpt && linerOpt.color ? selfHex(linerOpt.color) : 0x22141c;
        const linerThick = (linerOpt && linerOpt.color ? 5.5 : 4) + lashBoost * 1.4;
        openG.lineStyle(linerThick, linerCol, 1);
        openG.beginPath();
        openG.arc(ex, -10, eyeCfg.w * 0.48, Math.PI + 0.22, -0.22, false);
        openG.strokePath();

        // Winged eyeliner flick (always subtle on Aria, bold when liner selected)
        if ((linerOpt && linerOpt.color) || eyeCfg.wing) {
          openG.lineStyle(linerOpt && linerOpt.color ? 4.2 : 3.0, linerCol, 1);
          openG.lineBetween(ex + dir * (eyeCfg.w * 0.44), -17, ex + dir * (eyeCfg.w * 0.66), -26);
        }

        // Mascara lashes
        const lashCount = (id === 'maya' || id === 'aria' ? 4 : 3) + lashBoost * 2;
        openG.lineStyle(2.4, linerCol, 1);
        for (let l = 0; l < lashCount; l++) {
          const lx = ex + dir * (12 + l * 3.2);
          openG.lineBetween(lx, -27, lx + dir * 6, -34 - lashBoost * 2);
        }

        // Closed blink eyelid
        blinkG.lineStyle(5, 0x2a151c, 1);
        blinkG.beginPath();
        blinkG.arc(ex, -16, 21, 0.2, Math.PI - 0.2, false);
        blinkG.strokePath();
      });
    }

    function drawHairFront(g, styleId, baseCol, hiCol, shCol) {
      g.clear();
      if (state.towelMode) {
        // Wrapped white spa towel (Ref #3) raised cleanly above brows
        g.fillStyle(0xe8eef6, 1);
        g.fillEllipse(0, -118, 250, 128);
        g.fillStyle(0xffffff, 1);
        g.fillEllipse(0, -126, 238, 114);
        // Towel twist crest
        g.fillStyle(0xf2f6fc, 1);
        g.fillEllipse(-18, -172, 122, 72);
        g.fillStyle(0xffffff, 1);
        g.fillEllipse(18, -166, 116, 66);
        g.lineStyle(3, 0xd8e2f0, 0.85);
        g.strokeEllipse(0, -126, 234, 110);
        return;
      }

      // Top hair crown (sits cleanly above eyebrows so face is 100% clear)
      g.fillStyle(baseCol, 1);
      g.fillEllipse(-48, -116, 138, 92);
      g.fillEllipse(48, -116, 138, 92);

      // Center or side parting highlight
      g.fillStyle(hiCol, 0.48);
      g.fillEllipse(-46, -124, 72, 24);
      g.fillEllipse(46, -124, 72, 24);

      if (styleId === 'long_straight') {
        // Sleek front strands framing OUTER sides of face cleanly (Ref #4 & #5)
        g.fillStyle(baseCol, 1);
        g.beginPath();
        g.moveTo(-124, -104);
        window.CharacterRenderer._quadTo(g, -124, -104, -156, 60, -142, 295, 14);
        g.lineTo(-104, 295);
        window.CharacterRenderer._quadTo(g, -104, 295, -112, 70, -104, -74, 14);
        g.closePath();
        g.fillPath();

        g.beginPath();
        g.moveTo(124, -104);
        window.CharacterRenderer._quadTo(g, 124, -104, 156, 60, 142, 295, 14);
        g.lineTo(104, 295);
        window.CharacterRenderer._quadTo(g, 104, 295, 112, 70, 104, -74, 14);
        g.closePath();
        g.fillPath();

        g.fillStyle(hiCol, 0.45);
        g.fillRoundedRect(-132, -30, 16, 240, 8);
        g.fillRoundedRect(116, -30, 16, 240, 8);
      } else if (styleId === 'side_sweep') {
        // Raised airy side sweep above left brow
        g.fillStyle(baseCol, 1);
        g.fillEllipse(-26, -106, 170, 48);
        g.fillStyle(hiCol, 0.42);
        g.fillEllipse(-34, -112, 105, 18);
      } else if (styleId === 'princess_waves' || styleId === 'half_up_crown') {
        g.fillStyle(baseCol, 1);
        g.fillEllipse(-120, 22, 42, 164);
        g.fillEllipse(120, 22, 42, 164);
        g.fillStyle(hiCol, 0.36);
        g.fillEllipse(-118, 14, 16, 100);
        g.fillEllipse(118, 14, 16, 100);
      } else if (styleId === 'french_bob' || styleId === 'fluffy_lob') {
        // High wispy bangs keeping BOTH eyebrows clear!
        g.fillStyle(baseCol, 1);
        g.fillRoundedRect(-96, -126, 192, 42, 21);
        g.fillStyle(hiCol, 0.42);
        g.fillRoundedRect(-72, -115, 144, 12, 6);
      } else {
        // Wispy outer face-framing tendrils
        g.fillStyle(baseCol, 1);
        g.fillEllipse(-112, -24, 22, 84);
        g.fillEllipse(112, -24, 22, 84);
      }
    }

    function drawAccessories(g, outfitObj) {
      g.clear();
      // Earrings aligned with each model's earlobes
      const earData = window.SALON_DATA.OUTFITS.earrings.find(e => e.id === outfitObj.earrings);
      if (earData && earData.color) {
        const earOffset = { diana: 114, aria: 109, luna: 118, maya: 119 }[state.characterId] || 114;
        const ecol = selfHex(earData.color);
        [-earOffset, earOffset].forEach(ex => {
          g.fillStyle(ecol, 1);
          g.fillCircle(ex, 26, 8);
          g.fillCircle(ex, 40, 10);
          g.lineStyle(2, 0xffffff, 0.9);
          g.strokeCircle(ex, 40, 10);
        });
      }

      // Tiara / Hair clip
      const tiaraData = window.SALON_DATA.OUTFITS.tiaras.find(t => t.id === outfitObj.tiara);
      if (tiaraData && tiaraData.color && !state.towelMode) {
        const tcol = selfHex(tiaraData.color);
        const tgem = selfHex(tiaraData.gem);
        if (tiaraData.id === 'flower_clip') {
          g.fillStyle(tcol, 1);
          g.fillCircle(-68, -104, 18);
          g.fillCircle(-92, -104, 18);
          g.fillStyle(tgem, 1);
          g.fillCircle(-80, -104, 10);
        } else {
          // Royal tiara (Ref #2)
          g.fillStyle(tcol, 1);
          g.lineStyle(3, 0xffffff, 0.9);
          g.beginPath();
          g.moveTo(-64, -124);
          g.lineTo(-52, -172);
          g.lineTo(-26, -148);
          g.lineTo(0, -192);
          g.lineTo(26, -148);
          g.lineTo(52, -172);
          g.lineTo(64, -124);
          g.closePath();
          g.fillPath();
          g.strokePath();

          g.fillStyle(tgem, 1);
          g.fillCircle(0, -152, 9);
          g.fillCircle(-36, -138, 6);
          g.fillCircle(36, -138, 6);
        }
      }
    }

    function selfHex(hex) {
      return parseInt((hex || '#FFFFFF').replace('#', ''), 16);
    }

    container.refresh = (overrides) => {
      if (overrides) {
        Object.assign(state, overrides);
        if (overrides.makeup) state.makeup = Object.assign({}, state.makeup, overrides.makeup);
        if (overrides.outfit) state.outfit = Object.assign({}, state.outfit, overrides.outfit);
      }
      const ch = window.SALON_DATA.CHARACTERS.find(c => c.id === state.characterId) || window.SALON_DATA.CHARACTERS[0];
      const baseCol = selfHex(state.hairColorHex);
      const hiCol = selfHex(state.hairHighlightHex);
      const shCol = selfHex(state.hairShadowHex);

      drawHairBack(backHairG, state.hairStyleId, baseCol, hiCol, shCol);
      drawBody(bodyG, ch, state.outfit);
      drawFace(faceG, ch, state.makeup);
      drawMaskOverlay(maskOverlayG);
      drawEyes(eyesOpenG, eyesBlinkG, ch, state.makeup);
      drawHairFront(frontHairG, state.hairStyleId, baseCol, hiCol, shCol);
      drawAccessories(accG, state.outfit);
    };

    container.refresh();

    if (state.animate) {
      // Gentle breathing float
      scene.tweens.add({
        targets: container,
        y: y - 5,
        duration: 2100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // Natural blinking loop with cleanup on destroy
      const blinkEvent = scene.time.addEvent({
        delay: 3400,
        loop: true,
        callback: () => {
          if (!container.active) return;
          eyesOpenG.setVisible(false);
          eyesBlinkG.setVisible(true);
          scene.time.delayedCall(130, () => {
            if (!container.active) return;
            eyesOpenG.setVisible(true);
            eyesBlinkG.setVisible(false);
          });
        }
      });
      container.once('destroy', () => {
        if (blinkEvent) blinkEvent.remove(false);
      });
    }

    return container;
  },

  // Ref #1: Character from the back for Home Spa Back Treatment
  createBackSpaCharacter(scene, x, y, ch) {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    const skin = parseInt(ch.skin.replace('#', ''), 16);
    const skinSh = parseInt(ch.skinShadow.replace('#', ''), 16);

    // Lower arms & waist
    g.fillStyle(skinSh, 1);
    g.fillRoundedRect(-175, -18, 54, 240, 26);
    g.fillRoundedRect(121, -18, 54, 240, 26);
    g.fillStyle(skin, 1);
    g.fillRoundedRect(-170, -18, 48, 236, 24);
    g.fillRoundedRect(122, -18, 48, 236, 24);

    // Neck & smooth back torso
    g.fillStyle(skinSh, 1);
    g.fillRoundedRect(-44, -195, 88, 70, 26);
    g.fillEllipse(0, -10, 286, 290);
    g.fillRoundedRect(-132, -20, 264, 260, 56);

    g.fillStyle(skin, 1);
    g.fillRoundedRect(-40, -195, 80, 68, 24);
    g.fillEllipse(0, -14, 276, 280);
    g.fillRoundedRect(-126, -24, 252, 255, 52);

    // Subtle shoulder blade & spine shading
    g.lineStyle(4, skinSh, 0.4);
    g.lineBetween(0, -105, 0, 145);
    g.beginPath();
    g.arc(-62, -45, 42, -0.8, 1.1, false);
    g.strokePath();
    g.beginPath();
    g.arc(62, -45, 42, Math.PI - 1.1, Math.PI + 0.8, false);
    g.strokePath();

    // Lilac/Purple hair wrapped in towel (Ref #1)
    g.fillStyle(0xb994ea, 1);
    g.fillEllipse(0, -245, 198, 152);
    g.fillStyle(0xd5b8ff, 1);
    g.fillEllipse(0, -258, 178, 132);
    g.fillEllipse(0, -328, 118, 78);
    g.lineStyle(3, 0x9b6fd6, 0.65);
    g.strokeEllipse(0, -256, 176, 128);
    g.strokeEllipse(0, -328, 116, 76);

    // Green spa towel around waist (Ref #1)
    g.fillStyle(0x63c97b, 1);
    g.fillRoundedRect(-146, 152, 292, 138, 36);
    g.fillStyle(0x88e39c, 1);
    g.fillRoundedRect(-142, 144, 284, 42, 20);
    g.lineStyle(3, 0x4ca862, 0.7);
    g.lineBetween(-110, 206, 110, 212);
    g.lineBetween(-90, 240, 95, 245);

    c.add(g);
    return c;
  }
};
