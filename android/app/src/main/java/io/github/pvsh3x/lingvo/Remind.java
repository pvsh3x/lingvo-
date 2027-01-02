package io.github.pvsh3x.lingvo;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/** Когда напоминать и о чём. Без Android, чтобы проверять обычными тестами. Правила те же, что у бота (server/server.js). */
final class Remind {
    static final LocalTime LAST = LocalTime.of(23, 30);
    static final int NONE = 0, LESSON = 1, STREAK = 2;

    boolean on;
    LocalTime at = LocalTime.of(19, 0);
    /** Последний день с занятием и последний день серии (с учётом заморозок). */
    LocalDate done, streakDay;
    int streak;
    /** В какие дни уже сработали первое и второе напоминания. */
    LocalDate fired1, fired2;

    /** Второе напоминание, «серия под угрозой»: не раньше 21:30 и через 1,5 часа после первого. null — сегодня уже не успеть. */
    LocalTime second() {
        if (at.isAfter(LocalTime.of(22, 0))) return null;
        LocalTime t = at.plusMinutes(90), min = LocalTime.of(21, 30);
        t = t.isBefore(min) ? min : t;
        return t.isBefore(LAST) ? t : null;
    }

    /** Что показать сейчас. Отмечает сработавшее, поэтому дважды за день одно и то же не придёт. */
    int tick(LocalDateTime now) {
        LocalDate day = now.toLocalDate();
        LocalTime t = now.toLocalTime(), at2 = second();
        if (!on || !t.isBefore(LAST)) return NONE;
        boolean due1 = !t.isBefore(at) && !day.equals(fired1), due2 = at2 != null && !t.isBefore(at2) && !day.equals(fired2);
        if (due1) fired1 = day;
        if (due2) fired2 = day;
        if (day.equals(done)) return NONE;
        boolean alive = streak > 0 && streakDay != null && !streakDay.isBefore(day.minusDays(1));
        if (due2 && alive) return STREAK;
        return due1 ? LESSON : NONE;
    }

    /** Ближайшее будущее срабатывание. */
    LocalDateTime next(LocalDateTime now) {
        if (!on) return null;
        LocalTime at2 = second();
        for (int i = 0; i < 3; i++) {
            LocalDate d = now.toLocalDate().plusDays(i);
            if (!d.equals(fired1) && d.atTime(at).isAfter(now)) return d.atTime(at);
            if (at2 != null && !d.equals(fired2) && d.atTime(at2).isAfter(now)) return d.atTime(at2);
        }
        return null;
    }
}
