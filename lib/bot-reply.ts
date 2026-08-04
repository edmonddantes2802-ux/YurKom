import { PHONE } from '@/lib/contacts';
import { aiReply, type AiReply, type AiReplyInput } from '@/lib/ai';
import { getLastAssistantReply, rememberExchange } from '@/lib/ai-memory';
import { enqueueForChat } from '@/lib/chat-queue';

export type { AiReply };

/**
 * Ответ бота-секретаря с деградацией.
 *
 * Правило: клиент НИКОГДА не остаётся без ответа. ИИ — необязательное звено,
 * и любой его отказ (не подключён, ошибка, rate limit, не уложился в
 * `AI_TIMEOUT_MS`, вернул пустоту) молча переводит бота на шаблон. Человеку в
 * кризисе всё равно, почему молчит бот, — ему нужен ответ.
 *
 * История диалога (`rememberExchange`) пишется ЗДЕСЬ, а не в `lib/ai.ts`, и на
 * ВСЕХ путях, включая шаблон: до этой правки при любой деградации (постфильтр,
 * таймаут, сетевая ошибка) обмен вообще не попадал в память чата — на
 * следующем сообщении модель не видела, что клиент уже писал, и с высокой
 * вероятностью повторяла тот же путь к деградации ещё раз. Ложной памяти
 * здесь нет: что записываем в историю — то и было реально отправлено клиенту.
 */

/**
 * Сколько ждём ИИ. Поднято с 8 до 25 с: прод показал канал до Anthropic
 * стабильно медленным (успешные вызовы 2571–5949 мс против нормальных 1–2 с
 * у короткого ответа Sonnet) — на 8 с бюджет ретраев (`AI_TOTAL_BUDGET_MS` в
 * `lib/ai-config.ts`) не оставлял места на вторую попытку: реальный сбой упёрся
 * ровно в 7502 мс. Вебхук Telegram ждёт ответа ~60 с — 25 с укладывается с
 * большим запасом (см. `keepTyping` в `lib/telegram.ts`: индикатор набора
 * поддерживается всё это время, а не гаснет через 5 с).
 */
export const AI_TIMEOUT_MS = 25_000;

/**
 * Тексты деградации.
 *
 * Раньше был один константный FALLBACK_REPLY на любой сбой ИИ: клиент получал
 * дословно один и тот же текст сколько угодно раз подряд (см. разбор в
 * WORKLOG, инцидент 13:37–13:38 — «Заявка принята...» дважды подряд на два
 * разных сообщения), а сам текст обещал «юрист свяжется в ближайшее время»
 * круглосуточно, включая ночь и выходные, когда это неправда.
 *
 * Два независимых измерения:
 *   1. когда по Москве, по БЛИЖАЙШЕМУ рабочему окну (будни 8:00–19:00), а не
 *      по типу текущего дня: рабочее время (обещаем скорость, даём телефон),
 *      «до утра» (ближайшее окно — сегодня или завтра, будний день — пн–чт
 *      ночью и раннее утро пятницы) или «до понедельника» (пятница после
 *      конца рабочего дня, суббота и воскресенье целиком — там ближайшее
 *      окно не «утром», а только в понедельник);
 *   2. первый сбой в чате или уже не первый подряд — текст должен отличаться
 *      от того, что реально ушло клиенту прошлым сообщением, а не повторять
 *      его дословно.
 */
export const FALLBACK_REPLY_DAY = [
  'Передал ваше обращение юристу.',
  '',
  'Опишите пока подробнее: что произошло, когда, какие документы на руках. Так Иван сразу увидит картину целиком и ответит по существу.',
  '',
  `Срочно — звоните ${PHONE}`,
].join('\n');

export const FALLBACK_REPLY_DAY_REPEAT = [
  'Вижу ваше сообщение — оба уже у юриста.',
  '',
  `Если срочно, лучше позвонить: ${PHONE}`,
].join('\n');

export const FALLBACK_REPLY_NIGHT = [
  'Сообщение получил, всё сохранено. Юрист посмотрит утром, после 8:00 — ваше будет в числе первых.',
  '',
  'Опишите пока ситуацию подробно: что произошло, когда, какие документы на руках. Так он сразу увидит картину целиком.',
].join('\n');

export const FALLBACK_REPLY_NIGHT_REPEAT = [
  'Записал, всё сохранено. Юрист посмотрит утром, после 8:00.',
].join('\n');

export const FALLBACK_REPLY_WEEKEND = [
  'Сообщение получил, всё сохранено. Юрист посмотрит в понедельник — ваше будет в числе первых.',
  '',
  'Опишите пока ситуацию подробно: что произошло, когда, какие документы на руках. Так он сразу увидит картину целиком.',
].join('\n');

export const FALLBACK_REPLY_WEEKEND_REPEAT = [
  'Записал и это. Оба сообщения будут у юриста в понедельник утром.',
].join('\n');

const ALL_FALLBACK_REPLIES = new Set([
  FALLBACK_REPLY_DAY,
  FALLBACK_REPLY_DAY_REPEAT,
  FALLBACK_REPLY_NIGHT,
  FALLBACK_REPLY_NIGHT_REPEAT,
  FALLBACK_REPLY_WEEKEND,
  FALLBACK_REPLY_WEEKEND_REPEAT,
]);

/** Рабочее время по Москве: будни 8:00–19:00 обещаем скорую связь, за пределами — нет. */
const WORK_START_HOUR = 8;
const WORK_END_HOUR = 19;

/** Москва круглый год UTC+3, без сезонных переводов — смещение фиксированное. */
const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;

/** `weekday`: 0 — воскресенье, 6 — суббота (как у Date#getUTCDay). */
function moscowDateParts(now: Date): { hour: number; weekday: number } {
  const shifted = new Date(now.getTime() + MOSCOW_OFFSET_MS);
  return { hour: shifted.getUTCHours(), weekday: shifted.getUTCDay() };
}

/**
 * true — ближайшее открытие приёма (8:00 буднего дня) наступит не раньше
 * понедельника: пятница после конца рабочего дня, суббота и воскресенье
 * целиком. Ночь буднего дня (включая раннее утро пятницы, до начала её
 * рабочего дня) сюда не попадает — там ближайшее окно тем же или следующим
 * утром буднего дня, и текст вправе сказать «утром».
 */
function leadsToMonday(hour: number, weekday: number): boolean {
  if (weekday === 0 || weekday === 6) return true; // вс, сб — целиком
  return weekday === 5 && hour >= WORK_END_HOUR; // пятница после конца рабочего дня
}

/**
 * Выбирает текст деградации по ближайшему рабочему окну (см. leadsToMonday),
 * а не по типу текущего дня, плюс то, был ли последним реальным ответом
 * этому чату уже другой fallback (тогда берём вариант «повтор», чтобы не
 * прислать то же самое дословно второй раз подряд).
 */
export function pickFallbackReply(chatId: string, now = new Date()): string {
  const { hour, weekday } = moscowDateParts(now);
  const wasFallback = ALL_FALLBACK_REPLIES.has(getLastAssistantReply(chatId) ?? '');
  const isWorkingHours = weekday >= 1 && weekday <= 5 && hour >= WORK_START_HOUR && hour < WORK_END_HOUR;

  if (isWorkingHours) {
    return wasFallback ? FALLBACK_REPLY_DAY_REPEAT : FALLBACK_REPLY_DAY;
  }
  if (leadsToMonday(hour, weekday)) {
    return wasFallback ? FALLBACK_REPLY_WEEKEND_REPEAT : FALLBACK_REPLY_WEEKEND;
  }
  return wasFallback ? FALLBACK_REPLY_NIGHT_REPEAT : FALLBACK_REPLY_NIGHT;
}

export type ReplyRoute = 'ai' | 'fallback';

export type BotReply = {
  text: string;
  /** Каким путём пошёл ответ — пишется в лог. */
  via: ReplyRoute;
  /** Почему сработала деградация. Пусто, когда ответил ИИ. */
  reason?: string;
};

/** Отдельная функция, чтобы таймаут не зависел от реализации ИИ. */
function withTimeout(promise: Promise<string>, ms: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`ai timeout after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/** Что composeReply умеет подменять в тестах — по умолчанию настоящий aiReply. */
export type ComposeReplyDeps = { aiReply: AiReply };
const defaultDeps: ComposeReplyDeps = { aiReply };

/**
 * Возвращает ответ клиенту. Не бросает исключений: худший случай — шаблон.
 *
 * Выполнение поставлено в очередь по `chatId` (см. lib/chat-queue.ts): два
 * быстрых сообщения одного клиента подряд иначе читают историю диалога
 * параллельно, оба видят её пустой, и второй ответ не учитывает первый обмен
 * — с очередью второй вызов стартует только после того, как первый допишет
 * свой обмен в историю через rememberExchange. Разные chatId друг друга не
 * ждут.
 */
export async function composeReply(input: AiReplyInput, deps: ComposeReplyDeps = defaultDeps): Promise<BotReply> {
  return enqueueForChat(input.chatId, () => composeReplyTask(input, deps));
}

/** Деградация: выбирает текст ДО записи в историю — иначе pickFallbackReply увидит уже этот же ответ как «предыдущий». */
function degrade(input: AiReplyInput, reason: string): BotReply {
  const text = pickFallbackReply(input.chatId);
  rememberExchange(input.chatId, input.text, text);
  return { text, via: 'fallback', reason };
}

async function composeReplyTask(input: AiReplyInput, deps: ComposeReplyDeps): Promise<BotReply> {
  if (!deps.aiReply) {
    return degrade(input, 'ai is not configured');
  }

  try {
    const text = (await withTimeout(deps.aiReply(input), AI_TIMEOUT_MS)).trim();
    if (!text) {
      return degrade(input, 'ai returned empty text');
    }
    rememberExchange(input.chatId, input.text, text);
    return { text, via: 'ai' };
  } catch (err) {
    // Сюда попадают и таймаут, и сетевые ошибки, и rate limit от провайдера.
    const reason = err instanceof Error ? `${err.name}: ${err.message}` : 'unknown ai error';
    return degrade(input, reason);
  }
}
