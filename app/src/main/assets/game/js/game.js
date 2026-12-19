(function () {
  window.__hideBootSplash = function () {
    window.__dianaReady = true;
    var splash = document.getElementById('boot-splash');
    if (splash && !splash.classList.contains('hidden')) {
      splash.classList.add('hidden');
      setTimeout(function () {
        if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
      }, 320);
    }
  };

  function refreshScale() {
    var g = window.DianaSalonGame;
    if (g && g.scale) {
      try {
        g.scale.refresh();
      } catch (e) {}
    }
  }

  function startGame() {
    if (window.DianaSalonGame) return;
    if (typeof Phaser === 'undefined') {
      var err = document.getElementById('boot-error');
      if (err) {
        err.hidden = false;
        err.textContent = 'Game engine failed to load. Please tap Reload Salon.';
      }
      return;
    }

    var config = {
      type: Phaser.CANVAS,
      parent: 'game-container',
      width: window.SALON_DATA.WIDTH,
      height: window.SALON_DATA.HEIGHT,
      backgroundColor: '#28082b',
      render: {
        antialias: true,
        transparent: false,
        roundPixels: false
      },
      fps: {
        target: 45,
        limit: 60,
        smoothStep: true
      },
      loader: {
        maxParallelDownloads: 4
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.SALON_DATA.WIDTH,
        height: window.SALON_DATA.HEIGHT
      },
      input: {
        activePointers: 2
      },
      audio: {
        noAudio: true
      },
      callbacks: {
        postBoot: function () {
          refreshScale();
          setTimeout(refreshScale, 150);
          setTimeout(refreshScale, 500);
          window.__hideBootSplash();
        }
      },
      scene: [
        SplashScene,
        MainMenuScene,
        ActivityHubScene,
        HomeSpaTutorialScene,
        HomeSpaBackScene,
        FacialTreatmentScene,
        HairSalonScene,
        HairMakeoverScene,
        HairstyleGridScene,
        MakeupScene,
        DressUpScene,
        FinalResultScene
      ]
    };

    try {
      window.DianaSalonGame = new Phaser.Game(config);
    } catch (e) {
      var box = document.getElementById('boot-error');
      if (box) {
        box.hidden = false;
        box.textContent = 'Startup error: ' + (e && e.message ? e.message : String(e));
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGame);
  } else {
    startGame();
  }

  window.addEventListener('load', function () {
    refreshScale();
    setTimeout(refreshScale, 250);
  });
  window.addEventListener('resize', refreshScale);
  window.addEventListener('orientationchange', function () {
    setTimeout(refreshScale, 200);
  });

  document.addEventListener('visibilitychange', function () {
    if (!window.DianaSalonGame) return;
    if (document.hidden) {
      if (window.SalonAudio) window.SalonAudio.pauseAll();
      window.DianaSalonGame.loop.sleep();
    } else {
      window.DianaSalonGame.loop.wake();
      refreshScale();
      if (window.SalonAudio) window.SalonAudio.syncMusic();
    }
  });
})();
