package com.sinless7.arcade;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.webkit.ServiceWorkerClientCompat;
import androidx.webkit.ServiceWorkerControllerCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewFeature;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public final class ArcadeActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String ROOT = "https://" + HOST + "/arcade/";
    static final Set<String> FILES = Collections.unmodifiableSet(new HashSet<>(Arrays.asList("index.html","words.json","clues.json","chess.js",
        "chess-puzzles.json","manifest.webmanifest","sw.js","icon-192.png","icon-512.png",
        "icon-maskable-512.png","credits-chessjs.txt","credits-wordlist.txt","README.txt")));
    private WebView web;
    private FrameLayout root;
    private LinearLayout loading;
    private TextView message;
    private Button retry;
    private ProgressBar spinner;
    private boolean failed;
    private WebViewAssetLoader loader;

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        getWindow().setStatusBarColor(Color.rgb(5,7,15));
        getWindow().setNavigationBarColor(Color.rgb(5,7,15));
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(5,7,15));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout());
                v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
            } else {
                v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        setContentView(root);
        WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(getApplicationContext());
        loader = new WebViewAssetLoader.Builder().addPathHandler("/arcade/", path -> {
            String name = path.isEmpty() ? "index.html" : path;
            return FILES.contains(name) ? assets.handle(name) : blocked(404,"Not found");
        }).build();
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE)) {
            ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(new ServiceWorkerClientCompat() {
                @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                    return localResponse(request.getUrl(),request.getMethod());
                }
            });
        }
        showLoading();
        launchGame();
    }

    private void showLoading() {
        loading = new LinearLayout(this);
        loading.setGravity(Gravity.CENTER);
        loading.setOrientation(LinearLayout.VERTICAL);
        loading.setBackgroundColor(Color.rgb(5,7,15));
        int p=(int)(24*getResources().getDisplayMetrics().density);
        loading.setPadding(p,p,p,p);
        message = new TextView(this);
        message.setTextColor(Color.WHITE);
        message.setTextSize(19);
        message.setGravity(Gravity.CENTER);
        spinner = new ProgressBar(this);
        retry = new Button(this);
        retry.setText("Try again");
        retry.setOnClickListener(v -> launchGame());
        loading.addView(message); loading.addView(spinner); loading.addView(retry);
        root.addView(loading, new FrameLayout.LayoutParams(-1,-1));
    }

    private static boolean isLocal(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost())
            && (u.getPort()==-1 || u.getPort()==443) && u.getUserInfo()==null
            && u.getPath()!=null && u.getPath().startsWith("/arcade/");
    }

    private static WebResourceResponse blocked(int code,String reason) {
        return new WebResourceResponse("text/plain","UTF-8",code,reason,
            Collections.singletonMap("Cache-Control","no-store"),
            new ByteArrayInputStream(reason.getBytes(StandardCharsets.UTF_8)));
    }

    private WebResourceResponse localResponse(Uri url,String method) {
        if (!"GET".equals(method)||!isLocal(url)) return blocked(403,"Offline only");
        WebResourceResponse r=loader.shouldInterceptRequest(url);
        return r!=null?r:blocked(404,"Not found");
    }

    private void launchGame() {
        failed=false;
        if (web!=null) { root.removeView(web); web.destroy(); }
        message.setText("Loading SiNLESS7 Arcade");
        spinner.setVisibility(View.VISIBLE); retry.setVisibility(View.GONE);
        loading.setVisibility(View.VISIBLE);
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(5,7,15));
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req) {
                return !isLocal(req.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,String url) {
                return !isLocal(Uri.parse(url));
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req) {
                return localResponse(req.getUrl(),req.getMethod());
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest req,WebResourceError error) {
                if (view==web && req.isForMainFrame()) showError();
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail) {
                if(view==web) { root.removeView(view); view.destroy(); web=null; showError(); }
                return true;
            }
        });
        root.addView(web,0,new FrameLayout.LayoutParams(-1,-1));
        loading.bringToFront();
        final WebView started=web;
        web.loadUrl(ROOT+"index.html");
        pollReady(started,SystemClock.uptimeMillis()+20000);
    }

    private void pollReady(WebView started,long deadline) {
        if(web!=started || failed || isFinishing() || isDestroyed()) return;
        if(SystemClock.uptimeMillis()>=deadline){showError();return;}
        started.evaluateJavascript("document.getElementById('title')?.textContent==='SiNLESS7 Arcade' && document.body?.dataset.m==='hub'", result -> {
            if(web!=started || failed || isFinishing() || isDestroyed()) return;
            if("true".equals(result)) loading.setVisibility(View.GONE);
            else root.postDelayed(() -> pollReady(started,deadline),200);
        });
    }

    private void showError() {
        failed=true; loading.setVisibility(View.VISIBLE);
        message.setText("Arcade could not open. Please try again.");
        spinner.setVisibility(View.GONE);retry.setVisibility(View.VISIBLE);
        loading.bringToFront();
    }

    WebView gameView() { return web; }
    boolean gameReady() { return !failed && loading.getVisibility()==View.GONE; }

    @Override public void onBackPressed() {
        if(web==null||failed) {finish();return;}
        web.evaluateJavascript("(document.body?.dataset.m && document.body.dataset.m!=='hub' && document.getElementById('back')) ? (document.getElementById('back').click(),true) : false", result -> {
            if(!"true".equals(result)) finish();
        });
    }
    @Override protected void onDestroy() {
        if(web!=null){root.removeView(web);web.destroy();web=null;}
        super.onDestroy();
    }
}
