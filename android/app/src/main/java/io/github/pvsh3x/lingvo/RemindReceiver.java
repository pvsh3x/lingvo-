package io.github.pvsh3x.lingvo;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import org.json.JSONArray;
import org.json.JSONObject;

/** Напоминания ставит сам телефон будильником: интернет, VPN и серверы Google для них не нужны. */
public class RemindReceiver extends BroadcastReceiver {
    static final String CHANNEL = "remind", ALARM = "io.github.pvsh3x.lingvo.ALARM", TEST = "io.github.pvsh3x.lingvo.TEST";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("remind", Context.MODE_PRIVATE); }

    @Override public void onReceive(Context c, Intent i) {
        if (TEST.equals(i.getAction())) { show(c, text(c, Remind.LESSON, LocalDate.now()), 2); return; }
        SharedPreferences p = prefs(c);
        Remind r = load(p);
        LocalDateTime now = LocalDateTime.now();
        int what = r.tick(now);
        p.edit().putString("fired1", str(r.fired1)).putString("fired2", str(r.fired2)).commit();
        if (what != Remind.NONE) show(c, text(c, what, now.toLocalDate()), 1);
        schedule(c);
    }

    private static String str(LocalDate d) { return d == null ? "" : d.toString(); }
    private static LocalDate day(String s) { try { return LocalDate.parse(s); } catch (RuntimeException e) { return null; } }

    static JSONObject state(Context c) { try { return new JSONObject(prefs(c).getString("state", "{}")); } catch (Exception e) { return new JSONObject(); } }

    private static Remind load(SharedPreferences p) {
        Remind r = new Remind();
        try {
            JSONObject s = new JSONObject(p.getString("state", "{}"));
            r.on = s.optBoolean("on");
            r.at = LocalTime.parse(s.optString("at", "19:00"));
            r.done = day(s.optString("done")); r.streakDay = day(s.optString("streakDay")); r.streak = s.optInt("streak");
        } catch (Exception e) { r.on = false; }
        r.fired1 = day(p.getString("fired1", "")); r.fired2 = day(p.getString("fired2", ""));
        return r;
    }

    private static PendingIntent alarm(Context c, String action) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, RemindReceiver.class).setAction(action), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static boolean exact(Context c) { return Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms(); }

    private static void set(Context c, long at, String action) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (exact(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c, action));
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c, action));
    }

    static void schedule(Context c) {
        LocalDateTime n = load(prefs(c)).next(LocalDateTime.now());
        if (n == null) c.getSystemService(AlarmManager.class).cancel(alarm(c, ALARM));
        else set(c, n.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), ALARM);
    }

    /** Пробное уведомление идёт тем же путём, что и настоящее: через будильник. */
    static void test(Context c, int seconds) { set(c, System.currentTimeMillis() + seconds * 1000L, TEST); }

    private static String text(Context c, int what, LocalDate d) {
        JSONArray a = state(c).optJSONArray(what == Remind.STREAK ? "late" : "texts");
        return a == null || a.length() == 0 ? "Пора на короткий урок. Хватит и 5 минут." : a.optString((int) (d.toEpochDay() % a.length()));
    }

    static void channel(Context c) {
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Напоминания о занятиях", NotificationManager.IMPORTANCE_HIGH);
        ch.enableVibration(true);
        c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
    }

    static boolean allowed(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = nm.getNotificationChannel(CHANNEL);
        return nm.areNotificationsEnabled() && (ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE);
    }

    private static void show(Context c, String text, int id) {
        channel(c);
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_notif).setColor(0xff5b5bf0)
            .setContentTitle(state(c).optString("title", "Lingvo")).setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(open).setAutoCancel(true).build();
        c.getSystemService(NotificationManager.class).notify(id, n);
    }
}
