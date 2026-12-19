package com.example.ads

import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.ViewGroup
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Manages native Google AdMob test advertisements (Banner, Interstitial, Rewarded)
 * using Google's official Android test ad unit IDs.
 *
 * All public methods safely handle unavailable/offline ads so gameplay is never blocked.
 */
class SalonAdManager(private val activity: Activity) {

  companion object {
    private const val TAG = "DianaSalonAds"

    // Official Google AdMob Android Test Ad Unit IDs (replace before production release)
    const val TEST_BANNER_AD_UNIT_ID = "ca-app-pub-3940256099942544/6300978111"
    const val TEST_INTERSTITIAL_AD_UNIT_ID = "ca-app-pub-3940256099942544/1033173712"
    const val TEST_REWARDED_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917"

    // Bonus coins awarded for watching a rewarded test ad
    const val BONUS_COINS_AMOUNT = 50
  }

  private val mainHandler = Handler(Looper.getMainLooper())
  private val initExecutor = Executors.newSingleThreadExecutor()
  private val isInitializing = AtomicBoolean(false)
  private val isInitialized = AtomicBoolean(false)
  private val isDestroyed = AtomicBoolean(false)

  @Volatile private var bannerAdView: AdView? = null
  @Volatile private var interstitialAd: InterstitialAd? = null
  @Volatile private var rewardedAd: RewardedAd? = null

  private var isLoadingInterstitial = false
  private var isLoadingRewarded = false
  private var lastInterstitialShownAtMs = 0L
  private val interstitialCooldownMs = 15_000L

  fun initialize() {
    if (isDestroyed.get() || isInitialized.get() || !isInitializing.compareAndSet(false, true)) {
      return
    }
    initExecutor.execute {
      try {
        MobileAds.initialize(activity.applicationContext) { status ->
          if (isDestroyed.get()) return@initialize
          isInitialized.set(true)
          Log.d(TAG, "MobileAds initialized: ${status.adapterStatusMap.keys}")
          mainHandler.post {
            loadInterstitial()
            loadRewarded()
            bannerAdView?.loadAd(AdRequest.Builder().build())
          }
        }
      } catch (t: Throwable) {
        isInitializing.set(false)
        Log.e(TAG, "MobileAds initialization failed; continuing without ads", t)
      }
    }
  }

  fun createBannerAdView(context: Context): AdView {
    val adView = AdView(context).apply {
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.WRAP_CONTENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
      setAdSize(AdSize.BANNER)
      adUnitId = TEST_BANNER_AD_UNIT_ID
      adListener = object : AdListener() {
        override fun onAdLoaded() {
          Log.d(TAG, "Banner test ad loaded")
        }

        override fun onAdFailedToLoad(error: LoadAdError) {
          Log.w(TAG, "Banner test ad failed to load (${error.code}): ${error.message}")
        }
      }
    }
    bannerAdView = adView
    if (isInitialized.get()) {
      adView.loadAd(AdRequest.Builder().build())
    }
    return adView
  }

  fun pauseBanner() {
    mainHandler.post {
      try {
        bannerAdView?.pause()
      } catch (t: Throwable) {
        Log.w(TAG, "Banner pause ignored", t)
      }
    }
  }

  fun resumeBanner() {
    mainHandler.post {
      try {
        bannerAdView?.resume()
      } catch (t: Throwable) {
        Log.w(TAG, "Banner resume ignored", t)
      }
    }
  }

  fun destroyBanner(view: AdView? = bannerAdView) {
    mainHandler.post {
      try {
        if (view != null) {
          (view.parent as? ViewGroup)?.removeView(view)
          view.destroy()
        }
        if (bannerAdView === view) {
          bannerAdView = null
        }
      } catch (t: Throwable) {
        Log.w(TAG, "Banner destroy ignored", t)
      }
    }
  }

  fun loadInterstitial() {
    mainHandler.post {
      if (isDestroyed.get() || !isInitialized.get() || isLoadingInterstitial || interstitialAd != null) {
        return@post
      }
      isLoadingInterstitial = true
      try {
        InterstitialAd.load(
          activity,
          TEST_INTERSTITIAL_AD_UNIT_ID,
          AdRequest.Builder().build(),
          object : InterstitialAdLoadCallback() {
            override fun onAdLoaded(ad: InterstitialAd) {
              isLoadingInterstitial = false
              if (isDestroyed.get()) return
              interstitialAd = ad
              Log.d(TAG, "Interstitial test ad loaded")
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
              isLoadingInterstitial = false
              interstitialAd = null
              Log.w(TAG, "Interstitial test ad failed to load (${error.code}): ${error.message}")
            }
          }
        )
      } catch (t: Throwable) {
        isLoadingInterstitial = false
        Log.w(TAG, "Interstitial load error", t)
      }
    }
  }

  fun showInterstitial(onClosed: () -> Unit) {
    val completed = AtomicBoolean(false)
    fun finishOnce() {
      if (completed.compareAndSet(false, true)) {
        mainHandler.post(onClosed)
      }
    }

    mainHandler.post {
      val ad = interstitialAd
      val now = System.currentTimeMillis()
      if (isDestroyed.get() || activity.isFinishing || activity.isDestroyed) {
        finishOnce()
        return@post
      }
      if (ad == null) {
        Log.d(TAG, "Interstitial not ready; continuing gameplay")
        loadInterstitial()
        finishOnce()
        return@post
      }
      if (now - lastInterstitialShownAtMs < interstitialCooldownMs) {
        Log.d(TAG, "Interstitial on cooldown; continuing gameplay")
        finishOnce()
        return@post
      }

      interstitialAd = null
      ad.fullScreenContentCallback = object : FullScreenContentCallback() {
        override fun onAdShowedFullScreenContent() {
          lastInterstitialShownAtMs = System.currentTimeMillis()
          Log.d(TAG, "Interstitial test ad displayed")
        }

        override fun onAdDismissedFullScreenContent() {
          Log.d(TAG, "Interstitial test ad dismissed")
          loadInterstitial()
          finishOnce()
        }

        override fun onAdFailedToShowFullScreenContent(error: AdError) {
          Log.w(TAG, "Interstitial failed to show (${error.code}): ${error.message}")
          loadInterstitial()
          finishOnce()
        }
      }

      try {
        ad.show(activity)
      } catch (t: Throwable) {
        Log.w(TAG, "Interstitial show exception", t)
        loadInterstitial()
        finishOnce()
      }
    }
  }

  fun loadRewarded() {
    mainHandler.post {
      if (isDestroyed.get() || !isInitialized.get() || isLoadingRewarded || rewardedAd != null) {
        return@post
      }
      isLoadingRewarded = true
      try {
        RewardedAd.load(
          activity,
          TEST_REWARDED_AD_UNIT_ID,
          AdRequest.Builder().build(),
          object : RewardedAdLoadCallback() {
            override fun onAdLoaded(ad: RewardedAd) {
              isLoadingRewarded = false
              if (isDestroyed.get()) return
              rewardedAd = ad
              Log.d(TAG, "Rewarded test ad loaded")
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
              isLoadingRewarded = false
              rewardedAd = null
              Log.w(TAG, "Rewarded test ad failed to load (${error.code}): ${error.message}")
            }
          }
        )
      } catch (t: Throwable) {
        isLoadingRewarded = false
        Log.w(TAG, "Rewarded load error", t)
      }
    }
  }

  fun isRewardedReady(): Boolean = rewardedAd != null && !isDestroyed.get()

  fun showRewarded(
    onRewardEarned: (Int) -> Unit,
    onUnavailable: () -> Unit,
    onClosed: () -> Unit
  ) {
    mainHandler.post {
      val ad = rewardedAd
      if (isDestroyed.get() || activity.isFinishing || activity.isDestroyed || ad == null) {
        Log.d(TAG, "Rewarded ad not ready; notifying JS gracefully")
        loadRewarded()
        onUnavailable()
        return@post
      }

      rewardedAd = null
      ad.fullScreenContentCallback = object : FullScreenContentCallback() {
        override fun onAdShowedFullScreenContent() {
          Log.d(TAG, "Rewarded test ad displayed")
        }

        override fun onAdDismissedFullScreenContent() {
          Log.d(TAG, "Rewarded test ad dismissed")
          loadRewarded()
          onClosed()
        }

        override fun onAdFailedToShowFullScreenContent(error: AdError) {
          Log.w(TAG, "Rewarded ad failed to show (${error.code}): ${error.message}")
          loadRewarded()
          onUnavailable()
        }
      }

      try {
        ad.show(activity) { _ ->
          Log.d(TAG, "User earned bonus coins reward: $BONUS_COINS_AMOUNT")
          onRewardEarned(BONUS_COINS_AMOUNT)
        }
      } catch (t: Throwable) {
        Log.w(TAG, "Rewarded show exception", t)
        loadRewarded()
        onUnavailable()
      }
    }
  }

  fun destroyAll() {
    isDestroyed.set(true)
    interstitialAd = null
    rewardedAd = null
    destroyBanner()
    initExecutor.shutdownNow()
  }
}
