import Link from 'next/link';
import { lawyersList } from '@/content/lawyers';
import { services } from '@/content/services';

/**
 * Кто ведёт дело.
 *
 * Зачем блок: сайт юруслуг без человека проигрывает по всем сигналам доверия
 * сразу. Посетитель в кризисе выбирает не «службу», а того, кто возьмёт его
 * документы. Плюс для поиска: экспертность автора (E-E-A-T) на юридические
 * темы подтверждается именем, статусом и опытом, а не словом «эксперты».
 *
 * Данные берутся из content/lawyers.ts. Реестровый номер рендерится только
 * если он там есть: пустая строка «реестр №» выглядит как подделка.
 *
 * Если имя не заполнено, блок не рендерится вовсе — черновик с пустой
 * фамилией хуже, чем его отсутствие.
 */
export default function LawyerBlock() {
  const lawyer = lawyersList[0];
  if (!lawyer || !lawyer.fullName) return null;

  const initials = lawyer.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  const directions = services.filter((service) => Boolean(service.href));

  return (
    <section className="section lawyer" id="advokat">
      <div className="container split">
        <div className="lawyer-intro" data-reveal>
          <span className="kicker">Кто ведёт ваше дело</span>
          <h2>Работает адвокат, а не менеджер по заявкам</h2>
          <p className="lawyer-lead">
            Обращение попадает напрямую к адвокату. Он читает документы, он называет план действий и
            стоимость. Между вами и решением нет посредника, который «передаст юристу».
          </p>

          <div className="lawyer-card notched">
            <div className="lawyer-face" aria-hidden="true">
              {initials}
            </div>
            <div className="lawyer-identity">
              <p className="lawyer-name">{lawyer.fullName}</p>
              <p className="lawyer-status">
                {lawyer.status === 'адвокат' ? 'Адвокат' : 'Юрист'}
                {lawyer.registry ? ` · ${lawyer.registry.chamber}` : null}
              </p>
              <p className="lawyer-since">В практике с {lawyer.practiceSince} года</p>
              {lawyer.registry && (
                <p className="lawyer-registry">
                  Реестровый номер {lawyer.registry.number} · {lawyer.registry.chamber}
                </p>
              )}
            </div>
          </div>
        </div>

        <aside className="rail" data-reveal data-reveal-delay="2">
          <p className="rail-title">Ведёт все направления службы</p>
          <ul className="lawyer-directions">
            {directions.map((service) => (
              <li key={service.key}>
                <Link href={service.href as string}>{service.title}</Link>
              </li>
            ))}
          </ul>
          <a href="#qualifier" className="rail-cta">
            Описать ситуацию
            <span aria-hidden="true">→</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
