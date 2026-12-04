/**
 * Таймлайн шагов. Общий для посадочных и главной: визуальный язык «порядок
 * работы» должен быть один, иначе на главной и внутри направления он читается
 * как два разных сайта.
 *
 * Подписи секции вынесены в пропсы с дефолтами: посадочная говорит «Порядок
 * работы / Как мы действуем», главная — «После обращения / Что происходит
 * дальше». Разметка и стили при этом не дублируются.
 */
export default function Steps({
  steps,
  kicker = 'Порядок работы',
  title = 'Как мы действуем',
}: {
  steps: { title: string; desc: string }[];
  kicker?: string;
  title?: string;
}) {
  if (steps.length === 0) return null;
  return (
    <section
      className="section"
      style={{
        background: 'var(--color-bg-elevated)',
        borderBlock: '1px solid var(--color-border)',
      }}
    >
      <div className="container">
        <div className="sec-head" data-reveal>
          <span className="kicker">{kicker}</span>
          <h2>{title}</h2>
        </div>
        <div
          className="steps-timeline"
          style={{ '--step-count': steps.length } as React.CSSProperties}
          data-reveal
          data-reveal-delay="1"
        >
          {steps.map((step, i) => (
            <div className="step-item" key={step.title}>
              <div className="step-marker">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
