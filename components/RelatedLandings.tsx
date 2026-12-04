import Link from 'next/link';
import type { Landing } from '@/content/landings';
import { services } from '@/content/services';

/**
 * Перелинковка между смежными по смыслу посадочными (арест счёта ↔
 * субсидиарка и т.п.). Без этого блока посадочная — тупик: выйти можно
 * только на главную через лого в шапке.
 *
 * Названия берутся из `content/services.ts`, а не из `h1` посадочной: `h1`
 * — это обещание на весь экран с вопросительным знаком, и три таких заголовка
 * в ряд читаются как три крика. В карточке перелинковки нужен короткий
 * предметный ярлык, как в блоке направлений на главной.
 */
export default function RelatedLandings({ landings }: { landings: Landing[] }) {
  if (landings.length === 0) return null;
  return (
    <section className="section related">
      <div className="container">
        <div className="sec-head" data-reveal>
          <span className="kicker">Похожие ситуации</span>
          <h2>Могло случиться заодно с вашей</h2>
        </div>
        <div className="services-grid">
          {landings.map((landing, i) => {
            const service = services.find((item) => item.href === `/${landing.slug}`);
            return (
              <Link
                key={landing.slug}
                href={`/${landing.slug}`}
                className="service-card"
                data-reveal
                data-reveal-delay={String(Math.min(i + 1, 5))}
              >
                {service && <span className="service-tag">{service.tag}</span>}
                <h3 className="service-title">{service?.title ?? landing.h1}</h3>
                {service && <p className="service-desc">{service.desc}</p>}
                <span className="service-action">
                  Подробно о направлении
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
