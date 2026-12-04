import test from 'node:test';
import assert from 'node:assert/strict';
import { contactPromise, moscowClock, isWorkingHours } from '@/lib/working-hours';

/**
 * Обещание о связи — не текст, а расчёт: оно зависит от момента отправки.
 * Тест держит границы рабочего окна, потому что ошибка здесь означает
 * обещание перезвонить в три часа ночи (см. MITRAGOST-KB, раздел 4).
 *
 * Время в тестах задаётся в UTC, а не в локальной зоне машины: на сервере и на
 * ноутбуке разработчика она разная, а окно у службы одно — московское.
 */
const utc = (iso: string) => new Date(iso);

/** Понедельник, 10:00 МСК = 07:00 UTC. */
const MON_10 = utc('2026-12-07T07:00:00Z');
/** Понедельник, 07:59 МСК — до открытия. */
const MON_BEFORE = utc('2026-12-07T04:59:00Z');
/** Понедельник, 19:30 МСК — после закрытия. */
const MON_AFTER = utc('2026-12-07T16:30:00Z');
/** Пятница, 19:30 МСК — дальше только понедельник. */
const FRI_AFTER = utc('2026-12-11T16:30:00Z');
/** Суббота, 12:00 МСК. */
const SAT_NOON = utc('2026-12-12T09:00:00Z');

test('московское время считается от UTC, а не от локальной зоны', () => {
  const { weekday, minutes } = moscowClock(MON_10);
  assert.equal(weekday, 1);
  assert.equal(minutes, 10 * 60);
});

test('будний день внутри окна: обещание на сегодня до 19:00', () => {
  assert.match(contactPromise(MON_10), /сегодня в рабочее время — до 19:00/);
  assert.equal(isWorkingHours(MON_10), true);
});

test('до открытия обещание на сегодня с 8:00, а не «сейчас»', () => {
  assert.match(contactPromise(MON_BEFORE), /сегодня, как только начнётся рабочий день/);
  assert.equal(isWorkingHours(MON_BEFORE), false);
});

test('вечер буднего дня: обещание на завтра с 8:00', () => {
  assert.match(contactPromise(MON_AFTER), /завтра с 8:00/);
  assert.equal(isWorkingHours(MON_AFTER), false);
});

test('пятница после закрытия: обещание на понедельник, а не на субботу', () => {
  assert.match(contactPromise(FRI_AFTER), /в понедельник с 8:00/);
});

test('выходной: обещание на понедельник', () => {
  assert.match(contactPromise(SAT_NOON), /в понедельник с 8:00/);
});

test('ни одно обещание не содержит «ближайшее время»', () => {
  for (const at of [MON_10, MON_BEFORE, MON_AFTER, FRI_AFTER, SAT_NOON]) {
    assert.doesNotMatch(contactPromise(at), /ближайшее время/i);
  }
});
