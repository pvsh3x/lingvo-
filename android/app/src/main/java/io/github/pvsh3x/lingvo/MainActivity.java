package io.github.pvsh3x.lingvo;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.util.Arrays;
import org.json.JSONObject;

/** Окно приложения: показывает тот же Lingvo, что и в браузере, и даёт ему возможности телефона (Bridge, js/native.js). */
public class MainActivity extends Activity {
    static final String START = BuildConfig.START;
    private static final Uri HOME = Uri.parse(START);
    static final int REQ_FILE = 1, REQ_MIC = 2, REQ_NOTIF = 3, REQ_STT = 4, REQ_BATTERY = 5;
    private static final String NO_NET = "<meta name=viewport content='width=device-width'><style>body{font:18px sans-serif;text-align:center;padding:35vh 24px 0;background:#fbfaf6;color:#333}a{display:inline-block;margin-top:20px;padding:14px 28px;border-radius:16px;background:#5b5bf0;color:#fff;text-decoration:none}</style>"
        + "Для первого запуска нужен интернет.<br>Потом Lingvo откроется и без него.<br><a href='" + START + "'>Попробовать ещё раз</a>";

    WebView web;
    Bridge bridge;
    private FrameLayout root;
    private ValueCallback<Uri[]> fileCb;
    private Uri photo;
    private PermissionRequest micRequest;

    static boolean ours(Uri u) { return HOME.getScheme().equals(u.getScheme()) && HOME.getHost().equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(HOME.getPath()); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        RemindReceiver.channel(this);
        RemindReceiver.schedule(this);
        root = new FrameLayout(this);
        // полоски телефона и клавиатура не должны закрывать приложение
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        setContentView(root);
        bridge = new Bridge(this);
        takeIntent(getIntent());
        createWeb();
        // пока страница не прислала свои цвета: значки в строке состояния должны быть видны на светлом фоне
        bars(getColor(R.color.bg), (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES);
    }

    private void createWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " LingvoApp/1");
        web.addJavascriptInterface(bridge, "LingvoApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                openOutside(r.getUrl());
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, NO_NET, "text/html", "utf-8", null);
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // телефону не хватило памяти: открываем заново, а не закрываемся
                root.removeView(v); v.destroy(); createWeb(); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!HOME.getHost().equals(r.getOrigin().getHost()) || !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { r.deny(); return; }
                if (micAllowed()) grantMic(r);
                else { micRequest = r; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, REQ_MIC); }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (micRequest == r) micRequest = null; }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return pickFile(cb, p); }
        });
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(START);
    }

    private static void grantMic(PermissionRequest r) { r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); }
    boolean micAllowed() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }

    /** Наружу (браузер, Telegram, почта) пускаем только понятные адреса. */
    void openOutside(Uri u) {
        if (u.getScheme() == null || !Arrays.asList("https", "http", "tg", "mailto").contains(u.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (ActivityNotFoundException e) { emit("nobrowser", "{}"); }
    }

    /** Событие для js/native.js. json уже должен быть готовым JSON. */
    void emit(String type, String json) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.__app&&__app.on(" + JSONObject.quote(type) + "," + json + ")", null); });
    }

    private void takeIntent(Intent i) {
        if (i == null || i.getData() == null || !"lingvo".equals(i.getScheme()) || !"import".equals(i.getData().getHost())) return;
        String d = i.getStringExtra("d");
        setIntent(new Intent(this, MainActivity.class)); // иначе после пересоздания окна перенос предложат ещё раз
        if (d != null) { bridge.incoming = d; emit("import", "{}"); }
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); takeIntent(i); }

    /* ---------- Фото и файлы ---------- */
    private boolean pickFile(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb; photo = null;
        boolean image = Arrays.toString(p.getAcceptTypes()).contains("image");
        // для .json системный выбор по расширению прячет файлы, поэтому показываем все
        Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
        Intent ask = Intent.createChooser(pick, null);
        if (image) {
            try {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Images.Media.DISPLAY_NAME, "lingvo-" + System.currentTimeMillis() + ".jpg");
                v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                if (photo != null) ask.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo) });
            } catch (RuntimeException e) { photo = null; }
        }
        try { startActivityForResult(ask, REQ_FILE); return true; }
        catch (ActivityNotFoundException e) { fileCb = null; return false; }
    }

    private boolean hasPhoto() {
        if (photo == null) return false;
        try (java.io.InputStream in = getContentResolver().openInputStream(photo)) { return in != null && in.read() >= 0; } catch (Exception e) { return false; }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_BATTERY) { emit("status", bridge.status()); return; }
        if (req != REQ_FILE || fileCb == null) return;
        Uri picked = res == RESULT_OK && data != null ? data.getData() : null;
        boolean shot = res == RESULT_OK && picked == null && hasPhoto();
        fileCb.onReceiveValue(picked != null ? new Uri[] { picked } : shot ? new Uri[] { photo } : null);
        if (photo != null && !shot) try { getContentResolver().delete(photo, null, null); } catch (RuntimeException e) { /* пустая запись в галерее не мешает */ }
        fileCb = null; photo = null;
    }

    @Override public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_MIC && micRequest != null) { if (ok) grantMic(micRequest); else micRequest.deny(); micRequest = null; }
        if (req == REQ_STT) bridge.sttAllowed(ok);
        if (req == REQ_NOTIF) { if (!ok && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) && bridge.askedBefore) bridge.openNotifSettings(); emit("status", bridge.status()); }
    }

    /* ---------- Вид ---------- */
    void bars(int color, boolean dark) {
        root.setBackgroundColor(color);
        web.setBackgroundColor(color);
        if (Build.VERSION.SDK_INT < 35) { getWindow().setStatusBarColor(color); getWindow().setNavigationBarColor(color); }
        if (Build.VERSION.SDK_INT >= 30) {
            int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(dark ? 0 : m, m);
        } else getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    static int color(String s) { try { return Color.parseColor(s); } catch (RuntimeException e) { return 0xfffbfaf6; } }

    @Override protected void onResume() { super.onResume(); emit("status", bridge.status()); }

    @Override public void onBackPressed() {
        String f = web.getUrl() == null ? null : Uri.parse(web.getUrl()).getFragment();
        if (web.canGoBack() && f != null && !f.isEmpty() && !f.equals("home")) web.goBack(); else moveTaskToBack(true);
    }

    @Override protected void onDestroy() { bridge.close(); root.removeAllViews(); web.destroy(); web = null; super.onDestroy(); }
}
