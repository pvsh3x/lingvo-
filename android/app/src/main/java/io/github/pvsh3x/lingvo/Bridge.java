package io.github.pvsh3x.lingvo;

import android.Manifest;
import android.app.ActivityManager;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Возможности телефона, которых нет у встроенного браузера. Вызывается из js/native.js. Методы приходят не в главном потоке. */
public class Bridge {
    private static final String[] VOICES = { "en-US", "en-GB", "en-AU", "es-ES", "es-MX", "es-US", "fr-FR", "fr-CA", "pt-PT", "pt-BR", "ja-JP" };
    private final MainActivity a;
    private final TextToSpeech tts;
    private volatile boolean ttsReady;
    private SpeechRecognizer stt;
    private String sttLang;
    volatile String incoming;
    boolean askedBefore;

    Bridge(MainActivity a) {
        this.a = a;
        tts = new TextToSpeech(a.getApplicationContext(), st -> { ttsReady = st == TextToSpeech.SUCCESS; a.emit("voices", "{}"); });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { say("start", id); }
            @Override public void onDone(String id) { say("end", id); }
            @Override public void onError(String id) { say("error", id); }
            @Override public void onStop(String id, boolean interrupted) { say("end", id); }
        });
    }
    private void say(String type, String id) { a.emit("tts", obj("t", type, "id", id)); }
    private static String obj(Object... kv) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]); } catch (JSONException e) { throw new IllegalArgumentException(e); }
        return o.toString();
    }

    void close() { tts.shutdown(); if (stt != null) stt.destroy(); }

    /* ---------- Напоминания ---------- */
    @JavascriptInterface public void setReminders(String json) {
        try { new JSONObject(json); } catch (JSONException e) { return; }
        RemindReceiver.prefs(a).edit().putString("state", json).commit();
        RemindReceiver.schedule(a);
    }
    @JavascriptInterface public String status() {
        PowerManager pm = a.getSystemService(PowerManager.class);
        return obj("notif", RemindReceiver.allowed(a), "battery", pm.isIgnoringBatteryOptimizations(a.getPackageName()) && !a.getSystemService(ActivityManager.class).isBackgroundRestricted(), "exact", RemindReceiver.exact(a));
    }
    @JavascriptInterface public void askNotifications() {
        a.runOnUiThread(() -> {
            if (RemindReceiver.allowed(a)) { a.emit("status", status()); return; }
            if (Build.VERSION.SDK_INT >= 33 && a.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                // запрет навсегда: система больше не спрашивает, остаются настройки
                askedBefore = RemindReceiver.prefs(a).getBoolean("asked", false) && !a.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS);
                RemindReceiver.prefs(a).edit().putBoolean("asked", true).apply();
                a.requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, MainActivity.REQ_NOTIF);
            } else openNotifSettings();
        });
    }
    void openNotifSettings() { start(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, a.getPackageName())); }
    @JavascriptInterface public void askBattery() {
        a.runOnUiThread(() -> {
            Uri self = Uri.parse("package:" + a.getPackageName());
            boolean ignoring = a.getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(a.getPackageName());
            // уже разрешено, но фон запрещён вручную: это меняется только на странице приложения в настройках
            Intent i = new Intent(ignoring ? Settings.ACTION_APPLICATION_DETAILS_SETTINGS : Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, self);
            try { a.startActivityForResult(i, MainActivity.REQ_BATTERY); } catch (RuntimeException e) { start(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, self)); }
        });
    }
    @JavascriptInterface public void testReminder(int seconds) { RemindReceiver.test(a, Math.max(1, Math.min(600, seconds))); }

    /* ---------- Озвучка голосом телефона ---------- */
    @JavascriptInterface public String voices() {
        JSONArray out = new JSONArray();
        if (ttsReady) for (String v : VOICES) {
            try { if (tts.isLanguageAvailable(Locale.forLanguageTag(v)) >= TextToSpeech.LANG_COUNTRY_AVAILABLE) out.put(v); } catch (RuntimeException e) { /* голос сломан: пропускаем */ }
        }
        return out.toString();
    }
    @JavascriptInterface public void speak(String id, String text, String lang, float rate) {
        a.runOnUiThread(() -> {
            if (!ttsReady || tts.setLanguage(Locale.forLanguageTag(lang)) < TextToSpeech.LANG_AVAILABLE) { say("error", id); return; }
            tts.setSpeechRate(rate);
            if (tts.speak(text, TextToSpeech.QUEUE_ADD, new Bundle(), id) != TextToSpeech.SUCCESS) say("error", id);
        });
    }
    @JavascriptInterface public void stopSpeaking() { a.runOnUiThread(tts::stop); }

    /* ---------- Распознавание речи ---------- */
    @JavascriptInterface public boolean canListen() { return SpeechRecognizer.isRecognitionAvailable(a); }
    @JavascriptInterface public void listen(String lang) {
        a.runOnUiThread(() -> {
            sttLang = lang;
            if (a.micAllowed()) sttStart(); else a.requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MainActivity.REQ_STT);
        });
    }
    void sttAllowed(boolean ok) { if (ok) sttStart(); else a.emit("stt", obj("error", "not-allowed")); }
    @JavascriptInterface public void stopListening() { a.runOnUiThread(() -> { sttLang = null; if (stt != null) stt.cancel(); }); }
    private void sttStart() {
        if (sttLang == null) return; // пока спрашивали разрешение, ушли с экрана
        if (stt == null) { stt = SpeechRecognizer.createSpeechRecognizer(a); stt.setRecognitionListener(new Listener()); }
        stt.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, sttLang).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1));
    }
    private class Listener implements RecognitionListener {
        @Override public void onResults(Bundle b) {
            ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            a.emit("stt", obj("text", r == null || r.isEmpty() ? "" : r.get(0)));
        }
        @Override public void onError(int e) {
            boolean silent = e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || e == SpeechRecognizer.ERROR_CLIENT;
            a.emit("stt", obj("error", silent ? "no-speech" : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not-allowed" : "network"));
        }
        @Override public void onReadyForSpeech(Bundle b) { }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float v) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onPartialResults(Bundle b) { }
        @Override public void onEvent(int t, Bundle b) { }
    }

    /* ---------- Остальное ---------- */
    @JavascriptInterface public void share(String text) { start(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)); }
    @JavascriptInterface public void openBrowser(String url) { a.runOnUiThread(() -> a.openOutside(Uri.parse(url))); }
    @JavascriptInterface public void bars(String color, boolean dark) { a.runOnUiThread(() -> a.bars(MainActivity.color(color), dark)); }
    /** Сохраняет файл в «Загрузки». */
    @JavascriptInterface public boolean saveFile(String name, String text) {
        ContentValues v = new ContentValues();
        v.put(MediaStore.Downloads.DISPLAY_NAME, name);
        v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
        try {
            Uri u = a.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            try (OutputStream o = a.getContentResolver().openOutputStream(u)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
            return true;
        } catch (Exception e) { return false; }
    }
    /** Прогресс, присланный из браузера. Отдаём один раз. */
    @JavascriptInterface public String takeImport() { String d = incoming; incoming = null; return d; }

    private void start(Intent i) { a.runOnUiThread(() -> { try { a.startActivity(i); } catch (RuntimeException e) { a.emit("nobrowser", "{}"); } }); }
}
