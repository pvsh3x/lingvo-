package io.github.pvsh3x.lingvo;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.AlarmManager;
import android.app.Application;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import java.time.LocalDate;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowAlarmManager;

/** Окно, перенос и напоминания внутри Android (Robolectric). */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class ShellTest {
    private final Application app = RuntimeEnvironment.getApplication();

    private static JSONObject state(boolean on, String done) throws Exception {
        return new JSONObject().put("on", on).put("at", "00:00").put("title", "Моти").put("texts", new org.json.JSONArray().put("Пора заниматься")).put("late", new org.json.JSONArray().put("Серия ждёт")).put("streak", 0).put("done", done);
    }
    private void save(JSONObject s) { RemindReceiver.prefs(app).edit().putString("state", s.toString()).commit(); }
    private static boolean late() { return !java.time.LocalTime.now().isBefore(Remind.LAST); }

    @Test public void opensPageAndTakesProgressOnce() {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("lingvo://import")).putExtra("d", "abc");
        ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class, i).setup();
        MainActivity a = c.get();
        assertEquals(MainActivity.START, shadowOf(a.web).getLastLoadedUrl());
        assertNotNull(shadowOf(a.web).getJavascriptInterface("LingvoApp"));
        assertEquals("abc", a.bridge.takeImport());
        assertNull(a.bridge.takeImport());
        c.newIntent(new Intent(Intent.ACTION_VIEW, Uri.parse("lingvo://import")).putExtra("d", "def"));
        assertEquals("def", a.bridge.takeImport());
        c.newIntent(new Intent(Intent.ACTION_VIEW, Uri.parse("lingvo://other")).putExtra("d", "x"));
        assertNull(a.bridge.takeImport());
        a.bars(0xff112233, true);
        c.pause().stop().destroy();
    }

    @Test public void keepsForeignPagesOutside() {
        assertTrue(MainActivity.ours(Uri.parse(MainActivity.START + "#move")));
        for (String u : new String[] { "https://evil.example/lingvo-/", "https://pvsh3x.github.io.evil.example/lingvo-/", "file:///lingvo-/", "https://t.me/x" }) assertFalse(u, MainActivity.ours(Uri.parse(u)));
    }

    @Test public void alarmIsExactAndNotificationShown() throws Exception {
        ShadowAlarmManager.setCanScheduleExactAlarms(true);
        save(state(true, ""));
        new RemindReceiver().onReceive(app, new Intent(RemindReceiver.ALARM));
        ShadowAlarmManager.ScheduledAlarm next = shadowOf(app.getSystemService(AlarmManager.class)).peekNextScheduledAlarm();
        assertNotNull(next);
        assertEquals(AlarmManager.RTC_WAKEUP, next.getType());
        assertTrue(next.isAllowWhileIdle());
        assertTrue(next.getTriggerAtMs() > System.currentTimeMillis());
        if (late()) return;
        Notification n = shadowOf(app.getSystemService(NotificationManager.class)).getNotification(1);
        assertEquals("Моти", n.extras.getString(Notification.EXTRA_TITLE));
        assertEquals("Пора заниматься", n.extras.getCharSequence(Notification.EXTRA_TEXT).toString());
    }

    @Test public void silentWhenStudiedOrOff() throws Exception {
        save(state(true, LocalDate.now().toString()));
        new RemindReceiver().onReceive(app, new Intent(RemindReceiver.ALARM));
        assertEquals(0, shadowOf(app.getSystemService(NotificationManager.class)).size());
        save(state(false, ""));
        RemindReceiver.schedule(app);
        assertNull(shadowOf(app.getSystemService(AlarmManager.class)).peekNextScheduledAlarm());
    }

    @Test public void survivesReboot() throws Exception {
        save(state(true, LocalDate.now().toString()));
        new RemindReceiver().onReceive(app, new Intent(Intent.ACTION_BOOT_COMPLETED));
        assertNotNull(shadowOf(app.getSystemService(AlarmManager.class)).peekNextScheduledAlarm());
    }
}
