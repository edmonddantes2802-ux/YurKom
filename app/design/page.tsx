import type { Metadata } from 'next';
import './themes.css';
import { HOME_FAQ, HOME_STEPS } from '@/content/home';
import ScrollReveal from '@/components/ScrollReveal';
import Header from '@/components/Header';
import HomeHero from '@/components/HomeHero';
import Services from '@/components/Services';
import LawyerBlock from '@/components/LawyerBlock';
import WhyUs from '@/components/WhyUs';
import Steps from '@/components/Steps';
import FAQ from '@/components/FAQ';
import RepeatCTA from '@/components/RepeatCTA';
import Footer from '@/components/Footer';

/**
 * Выбор оформления главной.
 *
 * Страница служебная: показывает одну и ту же главную в четырёх системах
 * оформления, чтобы решение принималось на живом контенте, а не на картинках.
 * Контент, компоненты и разметка здесь общие - меняется только слой токенов
 * и несколько структурных правил из themes.css. Поэтому выбранный вариант
 * переносится в сайт правкой блока :root, а не переписыванием страницы.
 *
 * В прод не идёт: noindex, ссылки на неё нигде нет. После выбора варианта
 * маршрут app/design удаляется целиком.
 */

type Variant = {
  id: 'graphite' | 'paper' | 'bureau' | 'night';
  num: string;
  name: string;
  hint: string;
};

const VARIANTS: Variant[] = [
  { id: 'graphite', num: '01', name: 'Графит', hint: 'тёмный, латунь' },
  { id: 'paper', num: '02', name: 'Бумага', hint: 'светлый, редакционный' },
  { id: 'bureau', num: '03', name: 'Бюро', hint: 'светлый, чернильный' },
  { id: 'night', num: '04', name: 'Ночь', hint: 'тёмный, монохром' },
];

export const metadata: Metadata = {
  title: 'Выбор оформления',
  robots: { index: false, follow: false },
};

export default async function DesignPage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string; bar?: string }>;
}) {
  const { v, bar } = await searchParams;
  const current = VARIANTS.find((item) => item.id === v) ?? VARIANTS[0];

  return (
    <>
      {/* Тема ставится на <html> до первой отрисовки: иначе при загрузке
          мелькает базовая тёмная. Значение приходит только из списка выше,
          поэтому подстановка безопасна. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.dataset.theme = '${current.id}';`,
        }}
      />

      {bar !== '0' && (
        <div className="design-bar">
          <div className="design-bar-inner">
            <span className="design-bar-label">Оформление главной</span>
            <nav className="design-bar-links" aria-label="Варианты оформления">
              {VARIANTS.map((item) => (
                <a
                  key={item.id}
                  href={`/design?v=${item.id}`}
                  className="design-bar-link"
                  aria-current={item.id === current.id ? 'true' : undefined}
                >
                  <span className="design-bar-num">{item.num}</span>
                  {item.name}
                </a>
              ))}
            </nav>
            <a href="/" className="design-bar-link" style={{ marginLeft: 'auto' }}>
              На сайт
            </a>
          </div>
        </div>
      )}

      <ScrollReveal />
      <Header />
      <main id="main">
        <HomeHero />
        <Services />
        <LawyerBlock />
        <WhyUs />
        <Steps steps={HOME_STEPS} kicker="После обращения" title="Что происходит дальше" />
        <FAQ faq={HOME_FAQ} />
        <RepeatCTA />
      </main>
      <Footer />
    </>
  );
}
