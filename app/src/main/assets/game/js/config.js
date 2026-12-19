window.SALON_DATA = {
  WIDTH: 720,
  HEIGHT: 1280,
  STORAGE_KEY: 'diana_diy_beauty_salon_v1',

  CHARACTERS: [
    {
      id: 'diana',
      name: 'Diana',
      subtitle: 'Royal Princess',
      skin: '#F9D6C1',
      skinShadow: '#E8B398',
      eyeColor: '#5B7D4F',
      defaultHairColor: '#8B4FD9',
      defaultHairStyle: 'princess_waves',
      lipNatural: '#D97288',
      bubbleQuote: 'Welcome to my DIY Beauty Salon! Let us sparkle today!'
    },
    {
      id: 'aria',
      name: 'Aria',
      subtitle: 'Glam Star',
      skin: '#7A462E',
      skinShadow: '#5C311E',
      eyeColor: '#3A1E15',
      defaultHairColor: '#A8C8FF',
      defaultHairStyle: 'long_straight',
      lipNatural: '#9C4D4B',
      bubbleQuote: 'Pick something gorgeous... that makes your jaw drop!'
    },
    {
      id: 'luna',
      name: 'Luna',
      subtitle: 'Copper Muse',
      skin: '#BD7E5B',
      skinShadow: '#9B5F40',
      eyeColor: '#4E291A',
      defaultHairColor: '#D9531E',
      defaultHairStyle: 'long_straight',
      lipNatural: '#B35252',
      bubbleQuote: 'Bold shades and glossy locks—let us try them all!'
    },
    {
      id: 'maya',
      name: 'Maya',
      subtitle: 'Pastel Dream',
      skin: '#E5B494',
      skinShadow: '#C89270',
      eyeColor: '#4E3168',
      defaultHairColor: '#FF7EB6',
      defaultHairStyle: 'bouncy_curls',
      lipNatural: '#D46A84',
      bubbleQuote: 'Ready for a relaxing spa and a dreamy makeover!'
    }
  ],

  HAIR_COLORS: [
    { id: 'ice_blue', name: 'Ice Blue', hex: '#A8C8FF', highlight: '#E4F0FF', shadow: '#6B95E0' },
    { id: 'copper_orange', name: 'Copper Red', hex: '#D9531E', highlight: '#FF975C', shadow: '#8C2808' },
    { id: 'royal_purple', name: 'Royal Purple', hex: '#8B4FD9', highlight: '#C99BFF', shadow: '#522294' },
    { id: 'cream_blonde', name: 'Cream Blonde', hex: '#FBE4B4', highlight: '#FFF6DE', shadow: '#D3AE68' },
    { id: 'honey_gold', name: 'Honey Gold', hex: '#F5C469', highlight: '#FFE7A8', shadow: '#BF882C' },
    { id: 'rose_pink', name: 'Rose Pink', hex: '#FF7EB6', highlight: '#FFC2DD', shadow: '#C9417E' },
    { id: 'pastel_lilac', name: 'Lilac Mist', hex: '#C79BFF', highlight: '#EAD6FF', shadow: '#8956CC' },
    { id: 'mermaid_mint', name: 'Mint Aqua', hex: '#6CE5D5', highlight: '#BDF9F0', shadow: '#2CA596' },
    { id: 'espresso', name: 'Espresso', hex: '#4B2B23', highlight: '#855347', shadow: '#24120E' },
    { id: 'midnight', name: 'Midnight', hex: '#232036', highlight: '#524B75', shadow: '#0E0C18' }
  ],

  HAIR_STYLES: [
    { id: 'long_straight', name: 'Sleek Straight' },
    { id: 'princess_waves', name: 'Princess Waves' },
    { id: 'twin_braids', name: 'Twin Braids' },
    { id: 'bouncy_curls', name: 'Bouncy Curls' },
    { id: 'fluffy_lob', name: 'Fluffy Lob' },
    { id: 'high_ponytail', name: 'High Ponytail' },
    { id: 'top_knot_bun', name: 'Chic Top Bun' },
    { id: 'space_buns', name: 'Space Buns' },
    { id: 'french_bob', name: 'French Bob' },
    { id: 'side_sweep', name: 'Side Sweep' },
    { id: 'curly_afro', name: 'Crown Curls' },
    { id: 'half_up_crown', name: 'Half-Up Curls' }
  ],

  MAKEUP: {
    foundation: [
      { id: 'none', name: 'Natural', color: null },
      { id: 'porcelain', name: 'Dewy Glow', color: '#FFE5D8' },
      { id: 'warm_silk', name: 'Warm Silk', color: '#F3C5A3' },
      { id: 'golden_tan', name: 'Golden Bronze', color: '#C98A63' }
    ],
    eyeshadow: [
      { id: 'none', name: 'Bare', color: null },
      { id: 'rose_glitter', name: 'Rose Shimmer', color: '#FF7EB6' },
      { id: 'royal_violet', name: 'Royal Violet', color: '#9F6BFF' },
      { id: 'sky_ice', name: 'Ice Blue', color: '#78C8FF' },
      { id: 'peach_gold', name: 'Sunset Gold', color: '#FFA45B' }
    ],
    eyeliner: [
      { id: 'none', name: 'None', color: null },
      { id: 'classic_wing', name: 'Classic Wing', color: '#1F1426' },
      { id: 'plum_wing', name: 'Plum Wing', color: '#5A1B5E' },
      { id: 'glitter_wing', name: 'Sparkle Wing', color: '#2F3676' }
    ],
    mascara: [
      { id: 'none', name: 'Natural', level: 0 },
      { id: 'flutter', name: 'Flutter Lash', level: 1 },
      { id: 'glam_volume', name: 'Glam Volume', level: 2 }
    ],
    blush: [
      { id: 'none', name: 'None', color: null },
      { id: 'petal_pink', name: 'Petal Pink', color: '#FF7AA8' },
      { id: 'peach_bloom', name: 'Peach Bloom', color: '#FF9A76' },
      { id: 'berry_flush', name: 'Berry Flush', color: '#D94B82' }
    ],
    lipstick: [
      { id: 'none', name: 'Natural', color: null },
      { id: 'candy_pink', name: 'Candy Pink', color: '#FF5C9E' },
      { id: 'ruby_glam', name: 'Ruby Kiss', color: '#D62452' },
      { id: 'coral_crush', name: 'Coral Crush', color: '#FF6B4A' },
      { id: 'berry_plum', name: 'Berry Plum', color: '#8F2969' }
    ]
  },

  OUTFITS: {
    dresses: [
      { id: 'spa_robe', name: 'Spa Robe', primary: '#FFFFFF', accent: '#F2C6DE', trim: '#FF92C2' },
      { id: 'princess_pink', name: 'Pink Ballgown', primary: '#FF92C2', accent: '#FFD6EA', trim: '#FFD166' },
      { id: 'lavender_gala', name: 'Lavender Gala', primary: '#B388FF', accent: '#E4D4FF', trim: '#FFD166' },
      { id: 'aqua_chic', name: 'Aqua Cocktail', primary: '#4ADEDE', accent: '#C6FAFC', trim: '#FFFFFF' },
      { id: 'sunset_gold', name: 'Golden Gown', primary: '#FFB74D', accent: '#FFE6B0', trim: '#FF5CA8' }
    ],
    tiaras: [
      { id: 'none', name: 'None', color: null },
      { id: 'gold_tiara', name: 'Royal Tiara', color: '#FFD166', gem: '#FF5CA8' },
      { id: 'silver_crown', name: 'Crystal Crown', color: '#E2EBF8', gem: '#6EE7FF' },
      { id: 'flower_clip', name: 'Blossom Bow', color: '#FF7EB6', gem: '#FFE066' }
    ],
    necklaces: [
      { id: 'none', name: 'None', color: null },
      { id: 'pearl_choker', name: 'Pearl Strand', color: '#FFF8FC', gem: '#FF70B5' },
      { id: 'heart_pendant', name: 'Ruby Heart', color: '#FFD166', gem: '#FF4785' },
      { id: 'diamond_drop', name: 'Crystal Drop', color: '#E8F4FF', gem: '#5CE1E6' }
    ],
    earrings: [
      { id: 'none', name: 'None', color: null },
      { id: 'gem_drops', name: 'Sapphire Drops', color: '#6EE7FF' },
      { id: 'pink_hearts', name: 'Pink Hearts', color: '#FF66AA' },
      { id: 'gold_hoops', name: 'Gold Hoops', color: '#FFD166' }
    ],
    shoes: [
      { id: 'slippers', name: 'Spa Slippers', color: '#FFC2DD' },
      { id: 'pink_heels', name: 'Pink Pumps', color: '#FF5CA8' },
      { id: 'gold_sandals', name: 'Gold Heels', color: '#FFD166' },
      { id: 'crystal_glass', name: 'Glass Heels', color: '#A8E6FF' }
    ]
  }
};

window.GameState = {
  soundEnabled: true,
  musicEnabled: true,
  coins: 100,
  characterId: 'diana',
  hairStyleId: 'princess_waves',
  hairColorHex: '#8B4FD9',
  hairHighlightHex: '#C99BFF',
  hairShadowHex: '#522294',
  expression: 'happy',
  makeup: {
    foundation: 'none',
    eyeshadow: 'none',
    eyeliner: 'none',
    mascara: 'none',
    blush: 'none',
    lipstick: 'none'
  },
  outfit: {
    dress: 'princess_pink',
    tiara: 'gold_tiara',
    necklace: 'none',
    earrings: 'none',
    shoes: 'pink_heels'
  },
  completed: {
    homeSpaBack: false,
    homeSpaTutorial: false,
    facial: false,
    hairSalon: false,
    hairMakeover: false,
    hairstyleGrid: false,
    makeup: false,
    dressUp: false
  },
  savedLooks: [],

  getCharacter() {
    return window.SALON_DATA.CHARACTERS.find(c => c.id === this.characterId) || window.SALON_DATA.CHARACTERS[0];
  },

  selectCharacter(id) {
    const ch = window.SALON_DATA.CHARACTERS.find(c => c.id === id);
    if (!ch) return;
    this.characterId = ch.id;
    this.hairStyleId = ch.defaultHairStyle;
    this.setHairColor(ch.defaultHairColor);
    this.save();
  },

  setHairColor(hex) {
    const found = window.SALON_DATA.HAIR_COLORS.find(c => c.hex.toLowerCase() === hex.toLowerCase());
    if (found) {
      this.hairColorHex = found.hex;
      this.hairHighlightHex = found.highlight;
      this.hairShadowHex = found.shadow;
    } else {
      this.hairColorHex = hex;
      this.hairHighlightHex = '#FFFFFF';
      this.hairShadowHex = '#3A1E3D';
    }
    this.save();
  },

  saveLookToGallery() {
    const look = {
      id: Date.now(),
      characterId: this.characterId,
      hairStyleId: this.hairStyleId,
      hairColorHex: this.hairColorHex,
      dress: this.outfit.dress,
      tiara: this.outfit.tiara,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.savedLooks.unshift(look);
    if (this.savedLooks.length > 8) this.savedLooks.pop();
    this.save();
  },

  addCoins(amount) {
    const n = Number(amount) || 0;
    if (n > 0) {
      this.coins = Math.max(0, (Number(this.coins) || 0) + Math.round(n));
      this.save();
    }
    return this.coins;
  },

  save() {
    try {
      const payload = {
        soundEnabled: this.soundEnabled,
        musicEnabled: this.musicEnabled,
        coins: this.coins,
        characterId: this.characterId,
        hairStyleId: this.hairStyleId,
        hairColorHex: this.hairColorHex,
        hairHighlightHex: this.hairHighlightHex,
        hairShadowHex: this.hairShadowHex,
        makeup: this.makeup,
        outfit: this.outfit,
        completed: this.completed,
        savedLooks: this.savedLooks
      };
      localStorage.setItem(window.SALON_DATA.STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  },

  load() {
    try {
      const raw = localStorage.getItem(window.SALON_DATA.STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.soundEnabled === 'boolean') this.soundEnabled = p.soundEnabled;
      if (typeof p.musicEnabled === 'boolean') this.musicEnabled = p.musicEnabled;
      if (typeof p.coins === 'number' && !isNaN(p.coins)) this.coins = Math.max(0, Math.round(p.coins));
      if (p.characterId) this.characterId = p.characterId;
      if (p.hairStyleId) this.hairStyleId = p.hairStyleId;
      if (p.hairColorHex) this.hairColorHex = p.hairColorHex;
      if (p.hairHighlightHex) this.hairHighlightHex = p.hairHighlightHex;
      if (p.hairShadowHex) this.hairShadowHex = p.hairShadowHex;
      if (p.makeup) this.makeup = Object.assign({}, this.makeup, p.makeup);
      if (p.outfit) this.outfit = Object.assign({}, this.outfit, p.outfit);
      if (p.completed) this.completed = Object.assign({}, this.completed, p.completed);
      if (Array.isArray(p.savedLooks)) this.savedLooks = p.savedLooks;
    } catch (e) {}
  }
};

window.GameState.load();
