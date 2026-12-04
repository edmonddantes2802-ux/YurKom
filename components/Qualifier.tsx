'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { reachGoal, collectUtm } from '@/lib/analytics';
import { SITUATION_MIN, SITUATION_MAX, PHONE_INPUT_MAX } from '@/lib/limits';
import { hasPlausiblePhoneShape } from '@/lib/phone-hint';
import { TELEGRAM_URL } from '@/lib/contacts';
import { contactPromise } from '@/lib/working-hours';

type Status = 'idle' | 'sending' | 'success' | 'error';

// Нейтральные значения на случай, если посадочная их не переопределила.
const DEFAULT_PLACEHOLDER = 'Например: что произошло, когда, какие суммы затронуты…';
// «В рабочее время» — не оговорка мелким шрифтом, а условие обещания: ночью
// дежурства нет, и тридцать минут без этой приписки становятся недостоверной
// рекламой (ч. 3 ст. 5 ФЗ-38).
const DEFAULT_NOTE = 'Реагируем в течение 30 минут в рабочее время';

export default function Qualifier({
  slug,
  prompt,
  chips,
  placeholder = DEFAULT_PLACEHOLDER,
  note = DEFAULT_NOTE,
}: {
  slug: string;
  prompt: string;
  chips?: { label: string; prefix: string }[];
  placeholder?: string;
  note?: string;
}) {
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errorText, setErrorText] = useState('');
  const startedRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const baseId = useId();

  const chipsLabelId = `${baseId}-chips`;
  const messageId = `${baseId}-message`;
  const phoneId = `${baseId}-phone`;
  const phoneHintId = `${baseId}-phone-hint`;

  // Подсказка — только после того, как поле тронули (blur или попытка
  // отправки): на каждый набранный символ короткого номера подсказка мигала
  // бы «неверно» ещё до того, как человек его дописал.
  const phoneLooksInvalid = phoneTouched && !hasPlausiblePhoneShape(phone);

  function handleFocus() {
    if (!startedRef.current) {
      startedRef.current = true;
      reachGoal('qualifier_started');
    }
  }

  function handleChipClick(prefix: string) {
    // Своё, написанное руками, не затираем. Но если в поле лежит ровно
    // подставленный ранее префикс, чип должен переключаться: на телефоне по
    // 44-пиксельной кнопке промахиваются, и «нажал не туда — ничего не
    // происходит» читается как сломанные чипы.
    const untouched = !message || (chips ?? []).some((chip) => chip.prefix === message);
    if (untouched) {
      setMessage(prefix);
    }
    handleFocus();
    textareaRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;

    // Явный мусор вместо номера — не отправляем и не теряем набранное:
    // ни message, ни сам phone нигде не сбрасываются, только фокус уходит на
    // поле и включается подсказка (она уже была бы видна, будь поле тронуто
    // раньше — здесь мы это только гарантируем на случай прямого сабмита).
    if (!hasPlausiblePhoneShape(phone)) {
      setPhoneTouched(true);
      phoneRef.current?.focus();
      return;
    }

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';

    setStatus('sending');
    setErrorText('');
    reachGoal('qualifier_submitted');

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation: message,
          phone,
          // Источник заявки — слаг посадочной, на главной это 'homepage'.
          source: slug,
          utm: collectUtm(),
          honeypot,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus('success');
        reachGoal('lead_form', { slug });
      } else {
        setStatus('error');
        setErrorText(data.error || 'Не удалось отправить. Попробуйте ещё раз.');
      }
    } catch {
      setStatus('error');
      setErrorText('Ошибка сети. Попробуйте ещё раз.');
    }
  }

  if (status === 'success') {
    return (
      <div className="qualifier-wrap" id="qualifier" data-reveal data-reveal-delay="3">
        {/* Телефон не оставлен — сами связаться не можем, поэтому и заголовок,
            и текст другие: «свяжемся с вами» без номера было бы обещанием,
            которое нечем выполнить. Вместо него — способ написать самому,
            кнопкой, а не сноской мелким шрифтом. */}
        <div className="qualifier notched qualifier-success" role="status" aria-live="polite">
          {phone.trim() ? (
            <>
              <h2>Заявка отправлена</h2>
              <p className="qualifier-status success">
                Заявка у нас. {contactPromise()}. Документы можно прислать заранее — с ними разбор
                пойдёт быстрее.
              </p>
              <a
                className="btn btn-ghost qualifier-success-cta"
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => reachGoal('click_telegram')}
              >
                Прислать документы в Telegram
              </a>
            </>
          ) : (
            <>
              <h2>Заявка принята</h2>
              <p className="qualifier-status qualifier-success-note">
                Телефон вы не оставили — чтобы мы могли ответить, напишите нам в Telegram. Там же
                можно сразу описать детали.
              </p>
              <a
                className="btn btn-primary qualifier-success-cta"
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => reachGoal('click_telegram')}
              >
                Написать в Telegram
              </a>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="qualifier-wrap" id="qualifier" data-reveal data-reveal-delay="3">
      <form className="qualifier notched" onSubmit={handleSubmit}>
        <h2>Опишите ситуацию</h2>
        <p className="qualifier-hint">{prompt}</p>

        {/* Чипы — подсказка под конкретную боль. Не заданы в конфиге —
            блок не рендерим, пустую группу кнопок не показываем. */}
        {chips && chips.length > 0 && (
          <>
            <span className="qualifier-label" id={chipsLabelId}>
              С чего начать
            </span>
            <div className="qualifier-chips" role="group" aria-labelledby={chipsLabelId}>
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  className="qualifier-chip"
                  onClick={() => handleChipClick(chip.prefix)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </>
        )}

        <label className="qualifier-label" htmlFor={messageId}>
          Ситуация
        </label>
        {/* ym-disable-keys — Вебвизор Метрики не пишет то, что здесь набирают.
            В поле попадают персональные данные и обстоятельства дела. */}
        <textarea
          className="ym-disable-keys"
          ref={textareaRef}
          id={messageId}
          name="message"
          required
          minLength={SITUATION_MIN}
          maxLength={SITUATION_MAX}
          placeholder={placeholder}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={handleFocus}
        />

        <label className="qualifier-label" htmlFor={phoneId}>
          Телефон
        </label>
        {/* Подсказка короткая намеренно: на телефоне поле набрано 16-м кеглем
            (меньше — iOS зумит страницу при фокусе), и «Телефон для связи
            (необязательно)» обрезалось на полуслове. Смысл тот же, а подпись
            над полем и так есть. */}
        <input
          className="ym-disable-keys"
          ref={phoneRef}
          id={phoneId}
          name="phone"
          type="tel"
          maxLength={PHONE_INPUT_MAX}
          placeholder="Телефон (необязательно)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onFocus={handleFocus}
          onBlur={() => setPhoneTouched(true)}
          aria-invalid={phoneLooksInvalid || undefined}
          aria-describedby={phoneLooksInvalid ? phoneHintId : undefined}
        />
        {phoneLooksInvalid && (
          <p className="qualifier-status error" id={phoneHintId}>
            Проверьте номер телефона — например, +7 929 992-28-84
          </p>
        )}

        <div className="hp-field" aria-hidden="true">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="qualifier-actions">
          <span className="urgency-badge">{note}</span>
          <Button type="submit" disabled={status === 'sending'} style={{ width: '100%' }}>
            {status === 'sending' ? 'Отправляем…' : 'Получить оценку ситуации'}
          </Button>
        </div>

        {/* Согласие стоит ПОД кнопкой, а не отдельным чекбоксом: форма уже
            просит рассказать обстоятельства дела, и ещё одна галочка перед
            отправкой добавляет шаг человеку, который в кризисе. Уведомление и
            ссылка на политику — это минимум, при котором отправка заявки
            считается информированным согласием (ст. 9 152-ФЗ). */}
        <p className="qualifier-consent">
          Отправляя заявку, вы соглашаетесь с{' '}
          <Link href="/privacy">политикой обработки персональных данных</Link>.
        </p>

        {/* role="status" + aria-live: ошибка отправки должна быть озвучена
            скринридером, иначе для незрячего форма просто «не срабатывает». */}
        <div role="status" aria-live="polite">
          {status === 'error' && <p className="qualifier-status error">{errorText}</p>}
        </div>
      </form>
    </div>
  );
}
