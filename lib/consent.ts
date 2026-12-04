'use client';

/**
 * Согласие на аналитические cookie.
 *
 * Хранится в localStorage, а не в cookie: сам факт выбора не должен отправляться
 * на сервер и не должен попадать под удаление при чистке cookie браузером
 * пользователя без его ведома. Значение — строка, чтобы старые версии сайта не
 * ломались на неожиданном формате.
 *
 * Ключ живёт здесь, а не в компоненте: его читает инлайн-скрипт Метрики,
 * который встраивается в статический HTML. Единственный источник правды —
 * эта константа, значение продублировано в тексте скрипта осознанно (скрипт
 * исполняется до загрузки бандла).
 */

export const CONSENT_KEY = 'mitragost_consent_v1';
export const CONSENT_EVENT = 'mitragost:consent';

export type ConsentValue = 'all' | 'necessary';

export function readConsent(): ConsentValue | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'all' || value === 'necessary' ? value : null;
  } catch {
    // Приватный режим или запрет хранилища: считаем, что согласия нет.
    return null;
  }
}

export function writeConsent(value: ConsentValue): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Не смогли запомнить — счётчик просто не включится. Сообщать об этом
    // пользователю нечего: он уже нажал «принять».
  }
  if (value === 'all') {
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }
}
