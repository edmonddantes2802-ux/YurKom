import type { Metadata } from 'next';
import { SITE_URL, OG_IMAGE } from '@/lib/site';
import { OPERATOR, IS_LEGAL_DRAFT } from '@/content/legal';
import { POLICY_SECTIONS } from '@/content/policy';
import ScrollReveal from '@/components/ScrollReveal';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const TITLE = 'Политика обработки персональных данных — Митрагост';
const DESCRIPTION =
  'Какие данные собирает сайт, зачем они нужны, кому передаются и как отозвать согласие. Политика обработки персональных данных по 152-ФЗ.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: 'Митрагост',
    url: `${SITE_URL}/privacy`,
    locale: 'ru_RU',
    type: 'website',
    images: [OG_IMAGE],
  },
};

/**
 * Политика обработки персональных данных.
 *
 * Страница обязательна по статье 18.1 152-ФЗ: ссылка на неё должна быть
 * доступна с каждой страницы сайта (см. components/Footer.tsx) и стоять рядом
 * с формой (components/Qualifier.tsx).
 *
 * Черновик. Пока в content/legal.ts не заполнены реквизиты оператора, страница
 * показывает предупреждение — публиковать её в таком виде нельзя, и это
 * предупреждение адресовано не посетителю, а владельцу сайта.
 */
export default function PrivacyPage() {
  return (
    <>
      <ScrollReveal />
      <Header />
      <main id="main" className="legal-page">
        <div className="container legal-container">
          <nav className="legal-back" aria-label="Навигация">
            <a href="/">← На главную</a>
          </nav>

          <article className="legal-doc">
            <span className="kicker">Документы</span>
            <h1 className="legal-title">Политика обработки персональных данных</h1>
            <p className="legal-meta">
              Редакция от {OPERATOR.updatedAt} · {OPERATOR.brand}
            </p>

            {IS_LEGAL_DRAFT && (
              <aside className="legal-draft" role="note">
                <strong>Черновик. Не публиковать.</strong> Перед публикацией заполнить в{' '}
                <code>content/legal.ts</code>: полное наименование оператора, ИНН, ОГРН, юридический
                адрес. Отдельно и до запуска: уведомление Роскомнадзора об обработке данных (ст. 22
                152-ФЗ) и о трансграничной передаче в Telegram (ст. 12 152-ФЗ). Текст вычитать у
                юриста проекта.
              </aside>
            )}

            {POLICY_SECTIONS.map((section) => (
              <section className="legal-section" key={section.title}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                {section.list && (
                  <ul>
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
