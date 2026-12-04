/**
 * Рабочее окно службы и текст обещания о связи.
 *
 * Зачем модуль: на сайте нельзя писать «свяжемся в ближайшее время» — в три
 * часа ночи это обещание нечем выполнить. Проект уже знает своё окно (будни
 * 8:00–19:00 МСК), значит и обещание должно считаться по нему, а не быть
 * статичной строкой.
 *
 * Время считается по Москве без базы часовых поясов: у Москвы с 2014 года нет
 * перехода на летнее время, смещение всегда +3. Date на клиенте может стоять в
 * любом поясе, поэтому опорное значение — UTC-миллисекунды, а не локальные
 * часы браузера.
 */

const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;
const OPEN_MINUTES = 8 * 60; // 08:00
const CLOSE_MINUTES = 19 * 60; // 19:00

/** День недели (0 — воскресенье) и минуты от полуночи по Москве. */
export function moscowClock(now: Date): { weekday: number; minutes: number } {
  const shifted = new Date(now.getTime() + MSK_OFFSET_MS);
  return {
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

function isWorkday(weekday: number): boolean {
  return weekday >= 1 && weekday <= 5;
}

/**
 * Обещание о связи под текущий момент. Возвращает готовую фразу для экрана
 * «заявка отправлена».
 *
 * Намеренно НЕ называет точное время звонка: срок ответа в рабочее время —
 * 1–2 часа, и обещать «позвоним через 15 минут» значит обещать то, чего служба
 * не гарантирует. Здесь только граница окна, внутри которого ответ будет.
 */
export function contactPromise(now: Date = new Date()): string {
  const { weekday, minutes } = moscowClock(now);

  if (isWorkday(weekday)) {
    if (minutes < OPEN_MINUTES)
      return 'Свяжемся сегодня, как только начнётся рабочий день, — с 8:00 по Москве';
    if (minutes < CLOSE_MINUTES) return 'Свяжемся сегодня в рабочее время — до 19:00 по Москве';
    // Вечер буднего дня.
    if (weekday === 4) return 'Свяжемся завтра с 8:00 по Москве';
    if (weekday === 5) return 'Свяжемся в понедельник с 8:00 по Москве';
    return 'Свяжемся завтра с 8:00 по Москве';
  }

  // Выходные: пятница после 19:00 попадает сюда же — ближайшее окно в
  // понедельник. Суббота и воскресенье — тоже понедельник.
  return 'Свяжемся в понедельник с 8:00 по Москве';
}

/** В рабочие ли часы пришло обращение — для подписи под кнопкой. */
export function isWorkingHours(now: Date = new Date()): boolean {
  const { weekday, minutes } = moscowClock(now);
  return isWorkday(weekday) && minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}
