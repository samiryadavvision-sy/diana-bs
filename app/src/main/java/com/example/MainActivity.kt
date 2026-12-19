package com.example

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.ads.SalonAdManager
import com.example.ui.theme.MyApplicationTheme
import com.google.android.gms.ads.AdView
import java.io.IOException

private const val GAME_ORIGIN = "https://appassets.androidplatform.net"
private const val GAME_ENTRY_URL = "$GAME_ORIGIN/assets/game/index.html"
private const val MAX_AUTO_RECOVERIES = 2

class MainActivity : ComponentActivity() {
  private lateinit var adManager: SalonAdManager

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    adManager = SalonAdManager(this)
    adManager.initialize()

    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(AndroidColor.parseColor("#28082B")),
      navigationBarStyle = SystemBarStyle.dark(AndroidColor.parseColor("#28082B"))
    )
    setContent {
      MyApplicationTheme {
        SalonGameScreen(adManager = adManager)
      }
    }
  }

  override fun onDestroy() {
    if (::adManager.isInitialized) {
      adManager.destroyAll()
    }
    super.onDestroy()
  }
}

private class AdsJsBridge(
  private val adManager: SalonAdManager,
  private val webViewProvider: () -> WebView?
) {
  @JavascriptInterface
  fun showInterstitial() {
    adManager.showInterstitial {
      webViewProvider()?.evaluateJavascript(
        "if(window.SalonAds){window.SalonAds.onInterstitialClosed();}",
        null
      )
    }
  }

  @JavascriptInterface
  fun showRewarded() {
    adManager.showRewarded(
      onRewardEarned = { amount ->
        webViewProvider()?.evaluateJavascript(
          "if(window.SalonAds){window.SalonAds.onRewardEarned($amount);}",
          null
        )
      },
      onUnavailable = {
        webViewProvider()?.evaluateJavascript(
          "if(window.SalonAds){window.SalonAds.onRewardedUnavailable();}",
          null
        )
      },
      onClosed = {
        webViewProvider()?.evaluateJavascript(
          "if(window.SalonAds){window.SalonAds.onRewardedClosed();}",
          null
        )
      }
    )
  }

  @JavascriptInterface
  fun isRewardedReady(): Boolean = adManager.isRewardedReady()
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun SalonGameScreen(adManager: SalonAdManager) {
  val context = LocalContext.current
  val lifecycleOwner = LocalLifecycleOwner.current
  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var webViewKey by remember { mutableIntStateOf(0) }
  var recoveryCount by remember { mutableIntStateOf(0) }
  var isRendererAlive by remember(webViewKey) { mutableStateOf(true) }
  var showCrashFallback by remember { mutableStateOf(false) }

  BackHandler {
    val wv = webViewRef
    if (wv != null && isRendererAlive && !showCrashFallback) {
      wv.evaluateJavascript(
        """
        (function() {
          if (!window.DianaSalonGame) return 'exit';
          var active = window.DianaSalonGame.scene.getScenes(true);
          if (!active || active.length === 0) return 'exit';
          var key = active[0].scene.key;
          if (key === 'MainMenuScene' || key === 'SplashScene') return 'exit';
          var backMap = {
            ActivityHubScene: 'MainMenuScene',
            HomeSpaTutorialScene: 'ActivityHubScene',
            HomeSpaBackScene: 'ActivityHubScene',
            FacialTreatmentScene: 'HomeSpaBackScene',
            HairSalonScene: 'FacialTreatmentScene',
            HairMakeoverScene: 'HairSalonScene',
            HairstyleGridScene: 'HairMakeoverScene',
            MakeupScene: 'HairstyleGridScene',
            DressUpScene: 'MakeupScene',
            FinalResultScene: 'DressUpScene'
          };
          active[0].scene.start(backMap[key] || 'ActivityHubScene');
          return 'handled';
        })();
        """.trimIndent()
      ) { result ->
        if (result == "\"exit\"") {
          (context as? ComponentActivity)?.finish()
        }
      }
    } else {
      (context as? ComponentActivity)?.finish()
    }
  }

  DisposableEffect(lifecycleOwner, webViewRef, isRendererAlive) {
    val observer = LifecycleEventObserver { _, event ->
      when (event) {
        Lifecycle.Event.ON_PAUSE -> {
          adManager.pauseBanner()
          val wv = webViewRef
          if (wv != null && isRendererAlive) {
            wv.evaluateJavascript(
              "if(window.SalonAudio){window.SalonAudio.pauseAll();}",
              null
            )
            wv.onPause()
            wv.pauseTimers()
          }
        }
        Lifecycle.Event.ON_RESUME -> {
          adManager.resumeBanner()
          val wv = webViewRef
          if (wv != null && isRendererAlive) {
            wv.resumeTimers()
            wv.onResume()
            wv.evaluateJavascript(
              "if(window.SalonAudio){window.SalonAudio.syncMusic();}",
              null
            )
          }
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
    }
  }

  Column(
    modifier = Modifier
      .fillMaxSize()
      .background(Color(0xFF28082B))
      .windowInsetsPadding(WindowInsets.safeDrawing)
  ) {
    Box(
      modifier = Modifier
        .weight(1f)
        .fillMaxWidth()
    ) {
      if (showCrashFallback) {
        Column(
          modifier = Modifier
            .fillMaxSize()
            .padding(32.dp),
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.Center
        ) {
          Text(
            text = "Diana Salon paused",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = Color(0xFFFFE066),
            textAlign = TextAlign.Center
          )
          Spacer(modifier = Modifier.height(12.dp))
          Text(
            text = "The graphics view needed to restart. Tap below to continue your makeover.",
            style = MaterialTheme.typography.bodyMedium,
            color = Color(0xFFFFD6EC),
            textAlign = TextAlign.Center
          )
          Spacer(modifier = Modifier.height(24.dp))
          Button(
            onClick = {
              recoveryCount = 0
              showCrashFallback = false
              webViewKey += 1
            },
            colors = ButtonDefaults.buttonColors(
              containerColor = Color(0xFFE02581),
              contentColor = Color.White
            ),
            modifier = Modifier.testTag("retry_game_button")
          ) {
            Text("Reload Salon")
          }
        }
      } else {
        key(webViewKey) {
          AndroidView(
            modifier = Modifier
              .fillMaxSize()
              .testTag("salon_game_webview"),
            factory = { ctx ->
              WebView(ctx).apply {
                layoutParams = ViewGroup.LayoutParams(
                  ViewGroup.LayoutParams.MATCH_PARENT,
                  ViewGroup.LayoutParams.MATCH_PARENT
                )
                setBackgroundColor(AndroidColor.parseColor("#28082B"))
                isVerticalScrollBarEnabled = false
                isHorizontalScrollBarEnabled = false
                overScrollMode = WebView.OVER_SCROLL_NEVER
                visibility = View.VISIBLE

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                  setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
                }

                settings.apply {
                  javaScriptEnabled = true
                  domStorageEnabled = true
                  allowFileAccess = false
                  allowContentAccess = false
                  useWideViewPort = true
                  loadWithOverviewMode = true
                  textZoom = 100
                  mediaPlaybackRequiresUserGesture = false
                  setSupportZoom(false)
                  builtInZoomControls = false
                  displayZoomControls = false
                  cacheMode = WebSettings.LOAD_DEFAULT
                }

                addJavascriptInterface(
                  AdsJsBridge(adManager) { webViewRef },
                  "AndroidAds"
                )

                addOnLayoutChangeListener { view, _, _, _, _, _, _, _, _ ->
                  view.post {
                    (view as? WebView)?.evaluateJavascript(
                      "window.dispatchEvent(new Event('resize'));if(window.DianaSalonGame&&window.DianaSalonGame.scale){window.DianaSalonGame.scale.refresh();}",
                      null
                    )
                  }
                }

                webChromeClient = object : WebChromeClient() {
                  override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                    if (consoleMessage != null && consoleMessage.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                      Log.e(
                        "DianaSalonWeb",
                        "${consoleMessage.message()} (${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})"
                      )
                    }
                    return super.onConsoleMessage(consoleMessage)
                  }
                }
                webViewClient = object : WebViewClient() {
                  override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest
                  ): WebResourceResponse? {
                    val url = request.url ?: return null
                    if (url.host == "appassets.androidplatform.net" && url.path?.startsWith("/assets/") == true) {
                      val assetPath = url.path!!.removePrefix("/assets/")
                      return try {
                        val mime = guessMimeType(assetPath)
                        val encoding = if (isTextMime(mime)) "UTF-8" else null
                        if (assetPath.endsWith(".wav", ignoreCase = true)) {
                          val bytes = ctx.assets.open(assetPath).use { it.readBytes() }
                          val headers = mapOf(
                            "Access-Control-Allow-Origin" to "*",
                            "Content-Length" to bytes.size.toString()
                          )
                          WebResourceResponse(mime, encoding, 200, "OK", headers, bytes.inputStream())
                        } else {
                          val stream = ctx.assets.open(assetPath)
                          val headers = mapOf("Access-Control-Allow-Origin" to "*")
                          WebResourceResponse(mime, encoding, 200, "OK", headers, stream)
                        }
                      } catch (e: IOException) {
                        Log.e("DianaSalonWeb", "Missing asset: $assetPath", e)
                        null
                      }
                    }
                    return super.shouldInterceptRequest(view, request)
                  }

                  override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    view?.post {
                      view.evaluateJavascript(
                        "window.dispatchEvent(new Event('resize'));if(window.DianaSalonGame&&window.DianaSalonGame.scale){window.DianaSalonGame.scale.refresh();}",
                        null
                      )
                    }
                  }

                  override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                  ) {
                    super.onReceivedError(view, request, error)
                    Log.e(
                      "DianaSalonWeb",
                      "WebView error on ${request?.url}: ${error?.description}"
                    )
                  }

                  override fun onRenderProcessGone(
                    view: WebView?,
                    detail: RenderProcessGoneDetail?
                  ): Boolean {
                    isRendererAlive = false
                    webViewRef = null
                    Handler(Looper.getMainLooper()).post {
                      if (recoveryCount < MAX_AUTO_RECOVERIES) {
                        recoveryCount += 1
                        webViewKey += 1
                      } else {
                        showCrashFallback = true
                      }
                    }
                    return true
                  }
                }

                webViewRef = this
                loadUrl(GAME_ENTRY_URL)
              }
            },
            onRelease = { wv ->
              if (webViewRef === wv) {
                webViewRef = null
              }
              wv.removeJavascriptInterface("AndroidAds")
              wv.onPause()
              wv.pauseTimers()
              wv.stopLoading()
              wv.webViewClient = WebViewClient()
              (wv.parent as? ViewGroup)?.removeView(wv)
              wv.destroy()
            }
          )
        }
      }
    }

    // Native Google AdMob Banner Test Ad anchored cleanly below the game viewport
    Box(
      modifier = Modifier
        .fillMaxWidth()
        .heightIn(min = 50.dp)
        .background(Color(0xFF28082B))
        .testTag("admob_banner_container"),
      contentAlignment = Alignment.Center
    ) {
      AndroidView(
        factory = { ctx -> adManager.createBannerAdView(ctx) },
        onRelease = { adView: AdView -> adManager.destroyBanner(adView) }
      )
    }
  }
}

private fun isTextMime(mime: String): Boolean {
  return mime.startsWith("text/") ||
    mime == "application/javascript" ||
    mime == "application/json" ||
    mime == "image/svg+xml"
}

private fun guessMimeType(path: String): String {
  return when {
    path.endsWith(".html", ignoreCase = true) -> "text/html"
    path.endsWith(".css", ignoreCase = true) -> "text/css"
    path.endsWith(".js", ignoreCase = true) -> "application/javascript"
    path.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
    path.endsWith(".png", ignoreCase = true) -> "image/png"
    path.endsWith(".jpg", ignoreCase = true) || path.endsWith(".jpeg", ignoreCase = true) -> "image/jpeg"
    path.endsWith(".wav", ignoreCase = true) -> "audio/wav"
    path.endsWith(".json", ignoreCase = true) -> "application/json"
    else -> "application/octet-stream"
  }
}
