import { Suspense } from 'react';
import Script from 'next/script';
import MetrikaRouteHits from '@/components/MetrikaRouteHits';
import { CONSENT_KEY, CONSENT_EVENT } from '@/lib/consent';

/**
 * Яндекс.Метрика. Серверный компонент намеренно: инициализация должна попасть
 * в HTML статической страницы. Клиентский компонент с `useSearchParams` при
 * статическом рендере отдаёт fallback, и счётчик в разметке не появляется —
 * подключался бы только после гидрации, а `<noscript>`-пиксель терялся вовсе.
 *
 * ID — только из NEXT_PUBLIC_METRIKA_ID (переменная должна быть отмечена
 * Available at Buildtime, иначе инлайнится пустая строка и счётчик молча
 * отключается). Не задан — не рендерим ничего.
 *
 * На localhost счётчик не стартует. Страницы статические, хост клиента на
 * этапе сборки неизвестен, поэтому проверка живёт внутри инлайн-скрипта и
 * выполняется уже в браузере: разметка одинакова для прода и дева, гидрация
 * не расходится.
 *
 * Согласие. Скрипт Метрики ставит cookie `_ym_*` и поднимает Вебвизор, то есть
 * это аналитические cookie, а не необходимые для работы сайта. По 152-ФЗ они
 * не должны загружаться до явного согласия, поэтому счётчик стартует только
 * при `all` в хранилище согласия и по событию от полосы согласия
 * (components/CookieConsent.tsx). Пока согласия нет, `window.ym` не существует,
 * и lib/analytics.ts молча ничего не отправляет — ни одного запроса наружу.
 *
 * `<noscript>`-пиксель убран осознанно: без JS человек не может отправить
 * форму и не увидит полосу согласия, то есть согласие физически не получить.
 * Пиксель при этом ставил cookie — это ровно тот случай, который правило выше
 * запрещает.
 */
const METRIKA_ID = Number(process.env.NEXT_PUBLIC_METRIKA_ID) || 0;

export default function Metrika() {
  if (!METRIKA_ID) return null;

  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive">
        {`
          (function(){
            var h = location.hostname;
            if (h === "localhost" || h === "127.0.0.1" || h === "[::1]" || /\\.localhost$/.test(h)) return;

            var started = false;
            function start(){
              if (started) return;
              started = true;
              (function(m,e,t,r,i,k,a){
                m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],
                k.async=1,k.src=r,a.parentNode.insertBefore(k,a);
                m[i](${METRIKA_ID}, "init", {
                  clickmap: true,
                  trackLinks: true,
                  accurateTrackBounce: true,
                  // Записи сессий нужны для разбора юзабилити на старте.
                  // Поля формы закрыты классом ym-disable-keys (components/Qualifier.tsx):
                  // ситуация и телефон — персональные данные, их Вебвизор не пишет.
                  // Добавляя новые поля ввода, вешать этот класс на них тоже.
                  webvisor: true
                });
              })
              (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
            }

            var consent = null;
            try { consent = localStorage.getItem("${CONSENT_KEY}"); } catch (e) {}
            if (consent === "all") { start(); return; }
            window.addEventListener("${CONSENT_EVENT}", start, { once: true });
          })();
        `}
      </Script>

      {/* useSearchParams требует границы Suspense, иначе статический рендер
          страницы срывается в динамический. */}
      <Suspense fallback={null}>
        <MetrikaRouteHits />
      </Suspense>
    </>
  );
}
