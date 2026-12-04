'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { readConsent, writeConsent } from '@/lib/consent';

/**
 * Полоса согласия на аналитические cookie.
 *
 * Требование: трекеры не должны грузиться до явного согласия (152-ФЗ, ст. 6 и
 * 9; практика РКН по cookie). Поэтому Метрика стартует не сама, а по событию
 * отсюда — см. components/Metrika.tsx.
 *
 * Не модальное окно: модалка перекрывает первый экран именно тем посетителям,
 * которые в кризисе и пришли за формой. Полоса снизу не мешает читать и
 * закрывается одним нажатием.
 *
 * Гидрация: на сервере согласия не знаем, поэтому первый рендер — null, а
 * решение показываем после монтирования. Иначе разметка сервера и клиента
 * расходятся, и полоса мигает у тех, кто уже выбрал.
 */
export default function CookieConsent() {
  const [decided, setDecided] = useState<boolean | null>(null);

  useEffect(() => {
    setDecided(readConsent() !== null);
  }, []);

  if (decided === null || decided) return null;

  function choose(value: 'all' | 'necessary') {
    writeConsent(value);
    setDecided(true);
  }

  return (
    <div className="cookie-bar" role="region" aria-label="Согласие на аналитические cookie">
      <div className="cookie-inner">
        <p className="cookie-text">
          Аналитические cookie нужны для статистики. Пока вы не согласились, счётчик не загружается.{' '}
          <Link href="/privacy">Политика обработки данных</Link>
        </p>
        <div className="cookie-actions">
          <button
            type="button"
            className="btn btn-ghost cookie-btn"
            onClick={() => choose('necessary')}
          >
            Только необходимые
          </button>
          <button
            type="button"
            className="btn btn-primary cookie-btn"
            onClick={() => choose('all')}
          >
            Принять
          </button>
        </div>
      </div>
    </div>
  );
}
