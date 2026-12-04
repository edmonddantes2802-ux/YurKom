import type { Metadata } from 'next';
import {
  organizationSchema,
  homeLegalServiceSchema,
  faqSchema,
  serializeJsonLd,
} from '@/lib/schema';
import { SITE_URL, OG_IMAGE } from '@/lib/site';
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

const META_DESCRIPTION =
  'Антикризисная юридическая защита бизнеса: арест счетов, субсидиарная ответственность, налоговые споры, защита активов. Москва и область, оценка бесплатно.';

export const metadata: Metadata = {
  title: 'Митрагост — антикризисная юридическая защита бизнеса',
  description: META_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Митрагост — антикризисная юридическая защита бизнеса',
    description: META_DESCRIPTION,
    siteName: 'Митрагост',
    url: SITE_URL,
    locale: 'ru_RU',
    type: 'website',
    images: [OG_IMAGE],
  },
};

export default function Home() {
  const jsonLd = [
    organizationSchema(),
    homeLegalServiceSchema(META_DESCRIPTION),
    faqSchema(HOME_FAQ),
  ].filter(Boolean);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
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
