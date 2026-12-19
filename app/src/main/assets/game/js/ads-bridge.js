/**
 * Thin JS bridge to the native Android Google Mobile Ads SDK (AndroidAds).
 * Never blocks gameplay when ads are unavailable or when running outside Android WebView.
 */
window.SalonAds = {
  _pendingInterstitialCallback: null,
  _interstitialTimer: null,
  _pendingRewardCallback: null,
  _pendingUnavailableCallback: null,

  hasNativeBridge() {
    return typeof window.AndroidAds !== 'undefined' && window.AndroidAds !== null;
  },

  isRewardedReady() {
    try {
      return this.hasNativeBridge() && Boolean(window.AndroidAds.isRewardedReady());
    } catch (e) {
      return false;
    }
  },

  /**
   * Requests a native AdMob interstitial test ad before running afterCallback.
   * Always invokes afterCallback() even if the ad is unavailable or fails to show.
   */
  showInterstitial(afterCallback) {
    const done = typeof afterCallback === 'function' ? afterCallback : function () {};
    if (!this.hasNativeBridge() || typeof window.AndroidAds.showInterstitial !== 'function') {
      done();
      return;
    }

    this._clearInterstitialTimer();
    this._pendingInterstitialCallback = done;

    // Safety fallback so scene navigation can never stall
    this._interstitialTimer = setTimeout(() => {
      this.onInterstitialClosed();
    }, 8000);

    try {
      window.AndroidAds.showInterstitial();
    } catch (e) {
      this.onInterstitialClosed();
    }
  },

  onInterstitialClosed() {
    this._clearInterstitialTimer();
    const cb = this._pendingInterstitialCallback;
    this._pendingInterstitialCallback = null;
    if (typeof cb === 'function') cb();
  },

  _clearInterstitialTimer() {
    if (this._interstitialTimer) {
      clearTimeout(this._interstitialTimer);
      this._interstitialTimer = null;
    }
  },

  /**
   * Requests a native AdMob rewarded test ad for bonus coins.
   * Awards coins only when the native SDK triggers onRewardEarned(amount).
   */
  showRewarded(onReward, onUnavailable) {
    this._pendingRewardCallback = typeof onReward === 'function' ? onReward : null;
    this._pendingUnavailableCallback = typeof onUnavailable === 'function' ? onUnavailable : null;

    if (!this.hasNativeBridge() || typeof window.AndroidAds.showRewarded !== 'function') {
      this.onRewardedUnavailable();
      return;
    }

    try {
      window.AndroidAds.showRewarded();
    } catch (e) {
      this.onRewardedUnavailable();
    }
  },

  onRewardEarned(amount) {
    const coinsEarned = Number(amount) > 0 ? Number(amount) : 50;
    if (window.GameState && typeof window.GameState.addCoins === 'function') {
      window.GameState.addCoins(coinsEarned);
    }
    const cb = this._pendingRewardCallback;
    this._pendingRewardCallback = null;
    this._pendingUnavailableCallback = null;
    if (typeof cb === 'function') cb(coinsEarned);
  },

  onRewardedUnavailable() {
    const cb = this._pendingUnavailableCallback;
    this._pendingRewardCallback = null;
    this._pendingUnavailableCallback = null;
    if (typeof cb === 'function') cb();
  },

  onRewardedClosed() {
    this._pendingRewardCallback = null;
    this._pendingUnavailableCallback = null;
  }
};
