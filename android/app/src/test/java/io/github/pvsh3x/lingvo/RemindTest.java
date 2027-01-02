package io.github.pvsh3x.lingvo;

import static org.junit.Assert.*;
import java.time.*;
import org.junit.Test;

public class RemindTest {
    static final LocalDate D = LocalDate.of(2027, 1, 5);
    static Remind r(String at) { Remind r = new Remind(); r.on = true; r.at = LocalTime.parse(at); return r; }

    @Test public void fullDay() {
        Remind r = r("19:00"); r.streak = 4; r.streakDay = D.minusDays(1);
        assertEquals(D.atTime(19, 0), r.next(D.atTime(8, 0)));
        assertEquals(Remind.NONE, r.tick(D.atTime(18, 59)));
        assertEquals(Remind.LESSON, r.tick(D.atTime(19, 0)));
        assertEquals(Remind.NONE, r.tick(D.atTime(19, 1)));
        assertEquals(D.atTime(21, 30), r.next(D.atTime(19, 0, 1)));
        assertEquals(Remind.STREAK, r.tick(D.atTime(21, 30)));
        assertEquals(Remind.NONE, r.tick(D.atTime(21, 31)));
        assertEquals(D.plusDays(1).atTime(19, 0), r.next(D.atTime(21, 31)));
    }
    @Test public void studiedOrOff() {
        Remind r = r("19:00"); r.done = D; r.streak = 4; r.streakDay = D;
        assertEquals(Remind.NONE, r.tick(D.atTime(19, 0)));
        assertEquals(Remind.LESSON, r.tick(D.plusDays(1).atTime(19, 0)));
        r.on = false;
        assertEquals(Remind.NONE, r.tick(D.plusDays(2).atTime(19, 0)));
        assertNull(r.next(D.atTime(8, 0)));
    }
    @Test public void noDeadStreak() {
        Remind r = r("19:00"); r.streak = 4; r.streakDay = D.minusDays(3);
        assertEquals(Remind.LESSON, r.tick(D.atTime(19, 0)));
        assertEquals(Remind.NONE, r.tick(D.atTime(21, 30)));
    }
    @Test public void phoneWasOff() { // включили поздно: одно уведомление, а не два; ночью молчим
        Remind r = r("19:00"); r.streak = 4; r.streakDay = D.minusDays(1);
        assertEquals(Remind.STREAK, r.tick(D.atTime(22, 0)));
        assertEquals(Remind.NONE, r.tick(D.atTime(22, 1)));
        assertEquals(Remind.NONE, r("19:00").tick(D.atTime(23, 45)));
        assertEquals(Remind.NONE, r("19:00").tick(D.plusDays(1).atTime(0, 10)));
    }
    @Test public void lateTimes() {
        assertEquals(LocalTime.of(22, 30), r("21:00").second());
        assertNull(r("22:00").second());
        assertNull(r("23:15").second());
        assertEquals(D.plusDays(1).atTime(22, 0), r("22:00").next(D.atTime(22, 0)));
    }
}
