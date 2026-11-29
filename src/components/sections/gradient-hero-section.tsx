import { stegaClean } from 'next-sanity';
import { RichText } from '@/components/rich-text/rich-text';
import { GradientHeroPattern } from './gradient-hero-pattern';
import { Section } from './section';
import type { BlockProps } from './types';

type GradientHeroSectionProps = BlockProps<'gradientHeroSection'> & {
  title: string;
  titleDataAttribute: string;
  bodyDataAttribute: string;
};

export function GradientHeroSection({
  section, headingId, title, titleDataAttribute, bodyDataAttribute, ...props
}: GradientHeroSectionProps) {
  return (
    <Section
      {...props}
      anchor={section.anchor}
      aria-label={stegaClean(title)}
      surface="primary"
      className="relative isolate overflow-hidden bg-linear-to-br from-primary to-primary-hover py-20 lg:py-28"
      innerClassName="flex flex-col gap-6"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-foreground/50" />
      <GradientHeroPattern />
      <h1 id={headingId} data-sanity={titleDataAttribute} className="font-heading text-4xl lg:text-6xl">{title}</h1>
      {section.body?.length ? (
        <div data-sanity={bodyDataAttribute}>
          <RichText variant="prose" value={section.body} headingLevel={2} className="max-w-prose text-base leading-7" />
        </div>
      ) : null}
    </Section>
  );
}
