'use client';

import { useEffect, useState } from 'react';
import { TELEGRAM_URL, PHONE_HREF } from '@/lib/contacts';
import { reachGoal } from '@/lib/analytics';

/**
 * Липкая панель действий для телефона.
 *
 * Зачем: трафик в этой нише почти весь мобильный, а первый экран человек
 * пролистывает быстрее, чем решает заполнять поле «опишите ситуацию». Панель
 * даёт действие в один тап и остаётся на экране, пока он читает кейсы.
 *
 * Скрывается, когда форма видна на экране: две конкурирующие кнопки в одном
 * вьюпорте — это не «больше вариантов», а выбор без выбора. Наблюдатель на
 * `#qualifier`, а не на скролле: позиция формы разная на главной и на
 * посадочных.
 *
 * На десктопе элемент не рендерится вовсе (CSS display: none), поэтому
 * обработчики и наблюдатель там не работают.
 */
export default function StickyCta() {
  const [enabled, setEnabled] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById('qualifier');
    if (!target || !('IntersectionObserver' in window)) return;

    setEnabled(true);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setFormVisible(entry.isIntersecting);
      },
      // Отступ снизу: форма считается «видимой», когда её кнопка уже
      // приподнялась над панелью, а не когда показался верх карточки.
      { rootMargin: '0px 0px -30% 0px', threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Нет формы на странице (политика, 404) — нет и панели: звонить оттуда
  // можно из шапки, а лишний фиксированный слой только закрывает текст.
  if (!enabled || formVisible) return null;

  return (
    <div className="sticky-cta" role="group" aria-label="Быстрая связь">
      <a
        href={PHONE_HREF}
        className="btn btn-primary sticky-btn"
        onClick={() => reachGoal('click_phone')}
      >
        Позвонить
      </a>
      <a
        href={TELEGRAM_URL}
        className="btn btn-ghost sticky-btn"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => reachGoal('click_telegram')}
      >
        Telegram
      </a>
    </div>
  );
}
