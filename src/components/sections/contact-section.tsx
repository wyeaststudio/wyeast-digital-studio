import { stegaClean } from 'next-sanity';
import { ContactFormContainer } from './contact-form-container';
import { Section } from './section';
import type { BlockProps } from './types';

export function ContactSection({ section, headingId, ...props }: BlockProps<'contactSection'>) {
  const heading = stegaClean(section.heading);
  if (!heading) return null;

  const intro = stegaClean(section.intro);

  return (
    <Section
      {...props}
      anchor={section.anchor}
      surface={section.surface}
      headingId={headingId}
      innerClassName="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-12"
    >
      <div className="space-y-4 lg:sticky lg:top-32">
        <h2 id={headingId} className="font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">{heading}</h2>
        {intro && <p className="max-w-prose text-base leading-7 text-muted-foreground">{intro}</p>}
      </div>
      <ContactFormContainer />
    </Section>
  );
}
