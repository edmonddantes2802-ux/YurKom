/**
 * Лёгкая клиентская проверка «похоже на телефон» — до отправки формы.
 *
 * Не тянет libphonenumber-js (см. lib/validation.ts — та проверка серверная
 * и намеренно не импортируется в клиентский бандл ради веса). Здесь —
 * грубая эвристика по количеству цифр; финальное решение остаётся за
 * normalizePhone на сервере, который с этого шага уже не отклоняет заявку
 * при провале (см. app/api/lead/route.ts), а только помечает её.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasPlausiblePhoneShape } from '@/lib/phone-hint';

test('«12» — не похоже на телефон', () => {
  assert.equal(hasPlausiblePhoneShape('12'), false);
});

test('пустая строка — телефон необязателен, эвристике проверять нечего', () => {
  assert.equal(hasPlausiblePhoneShape(''), true);
  assert.equal(hasPlausiblePhoneShape('   '), true);
});

test('нормальный российский номер в разных записях — похож на телефон', () => {
  assert.equal(hasPlausiblePhoneShape('+7 929 992-28-84'), true);
  assert.equal(hasPlausiblePhoneShape('8 929 992 28 84'), true);
  assert.equal(hasPlausiblePhoneShape('9299922884'), true);
});

test('международный номер — похож на телефон', () => {
  assert.equal(hasPlausiblePhoneShape('+1 555 234 5678'), true);
});

test('буквы без цифр — не похоже на телефон', () => {
  assert.equal(hasPlausiblePhoneShape('позвоните мне'), false);
});

test('слишком длинная цифровая строка — за пределами E.164', () => {
  assert.equal(hasPlausiblePhoneShape('1'.repeat(20)), false);
});
