import { stegaClean } from 'next-sanity';
import { ContactFormContainer } from './contact-form-container';
import { Section } from './section';
import type { BlockProps } from './types';

export function ContactSection({ section, headingId, isPageHeading = false, ...props }: BlockProps<'contactSection'> & { isPageHeading?: boolean }) {
  if (!stegaClean(section.heading)) return null;
  const Heading = isPageHeading ? 'h1' : 'h2';

  return (
    <Section
      {...props}
      anchor={section.anchor}
      surface={section.surface}
      headingId={headingId}
      innerClassName="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-12"
    >
      <div className="space-y-4">
        <Heading id={headingId} className="font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">{section.heading}</Heading>
        {stegaClean(section.intro) && <p className="max-w-prose text-base leading-7">{section.intro}</p>}
      </div>
      <ContactFormContainer />
    </Section>
  );
}
