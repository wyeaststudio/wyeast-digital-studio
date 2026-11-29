import { ArrowRight } from 'lucide-react';
import { stegaClean } from 'next-sanity';
import { GradientHeroPattern } from './gradient-hero-pattern';
import { Icon } from './icons';
import { Section } from './section';
import { SectionHeading } from './section-heading';
import type { BlockProps } from './types';

export function ProcessStepsSection({ section, headingId, ...props }: BlockProps<'processStepsSection'>) {
  if (!section.heading) return null;
  const surface = stegaClean(section.surface) ?? 'background';
  const showPattern = surface === 'primary' && section.showPattern === true;
  const connectorColor = surface === 'primary' ? 'text-primary-foreground'
    : surface === 'card' ? 'text-card-foreground' : 'text-foreground';
  return (
    <Section {...props} headingId={headingId} anchor={section.anchor} surface={section.surface} className={showPattern ? 'relative isolate overflow-hidden' : undefined} innerClassName="flex flex-col gap-12 lg:gap-16">
      {showPattern && <>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-foreground/50" />
        <GradientHeroPattern />
      </>}
      <SectionHeading heading={section.heading} headingId={headingId} intro={section.intro} />
      <ol className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        {section.steps?.map((step, index, steps) => (
          <li key={step._key} className="relative min-w-0 flex-1 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md bg-accent p-2 text-accent-foreground"><Icon name={step.icon} className="size-6" /></span>
              <p className="rounded-lg bg-primary px-2.5 py-0.5 text-xs text-primary-foreground">Step {String(index + 1).padStart(2, '0')}</p>
            </div>
            <h3 className="mb-2 wrap-break-word text-xl font-bold">{step.title}</h3>
            <p className="wrap-break-word text-sm leading-5 text-muted-foreground">{step.description}</p>
            {index < steps.length - 1 && <ArrowRight aria-hidden="true" className={`absolute top-1/2 -right-8 hidden size-6 ${connectorColor} lg:block`} />}
          </li>
        ))}
      </ol>
    </Section>
  );
}
