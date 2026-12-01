import { RichText } from '@/components/rich-text/rich-text';
import { Section } from './section';
import type { BlockProps } from './types';

export function SplitTextSection({ section, headingId, ...props }: BlockProps<'splitTextSection'>) {
  return (
    <Section {...props} anchor={section.anchor} surface={section.surface}>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        {section.items?.map((item) => (
          <div key={item._key} className="min-w-0 space-y-8">
            <h2 id={`${headingId}-${item._key}`} className="text-3xl leading-9 lg:text-4xl lg:leading-10">{item.heading}</h2>
            <RichText variant="prose" value={item.body} headingLevel={3} className="max-w-prose text-base leading-7" />
          </div>
        ))}
      </div>
    </Section>
  );
}
