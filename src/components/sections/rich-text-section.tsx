import { stegaClean } from 'next-sanity';
import { RichText } from '@/components/rich-text/rich-text';
import { GradientHeroPattern } from './gradient-hero-pattern';
import { Section } from './section';
import type { BlockProps } from './types';

export function RichTextSection({ section, headingId, ...props }: BlockProps<'richTextSection'>) {
  const leftAligned = stegaClean(section.contentAlignment) === 'left';
  const showGradientPattern = stegaClean(section.surface) === 'primary' && section.showGradientPattern === true;
  return (
    <Section
      {...props} headingId={section.heading ? headingId : undefined}
      anchor={section.anchor} surface={section.surface} innerClassName={leftAligned ? 'space-y-8' : 'max-w-prose space-y-8'}
      className={showGradientPattern ? 'relative isolate overflow-hidden bg-linear-to-br from-primary to-primary-hover' : undefined}
    >
      {showGradientPattern && <GradientHeroPattern />}
      {section.heading && <h2 id={headingId} className="text-3xl leading-9 lg:text-4xl lg:leading-10">{section.heading}</h2>}
      <RichText variant="prose" value={section.body} headingLevel={section.heading ? 3 : 2} className={leftAligned ? 'max-w-prose text-base leading-7' : 'text-base leading-7'} />
    </Section>
  );
}
