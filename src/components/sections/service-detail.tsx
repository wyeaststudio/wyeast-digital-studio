import { FaqSection } from '@/components/sections/faq-section';
import { Section } from '@/components/sections/section';
import { ContactFormContainer } from '@/components/sections/contact-form-container';
import { visibleFaqs } from '@/lib/page-sections';
import { RichText } from '@/components/rich-text/rich-text';
import type { SERVICE_QUERY_RESULT } from '../../../sanity.types';

type Service = NonNullable<SERVICE_QUERY_RESULT>;

export function ServiceDetail({ service }: { service: Service }) {
  const faqs = visibleFaqs(service.faqs);

  return (
    <article>
      <Section headingId="service-title" surface="background">
        <div className="max-w-200 space-y-6">
          <p className="inline-block rounded-lg border px-2.5 py-0.5 text-xs font-medium">Services</p>
          <h1 id="service-title" className="font-heading text-4xl leading-tight lg:text-6xl">{service.title}</h1>
          {service.summary && <p className="max-w-prose text-lg leading-8 text-muted-foreground">{service.summary}</p>}
          <RichText
            value={service.introduction}
            variant="prose"
            headingLevel={2}
            className="max-w-prose text-base leading-7"
          />
        </div>
      </Section>

      {service.scope?.length ? (
        <Section headingId="service-scope" surface="card">
          <div className="grid gap-6 lg:grid-cols-3 lg:gap-12">
            <h2 id="service-scope" className="font-heading text-3xl leading-9 lg:text-4xl">Scope and deliverables</h2>
            <RichText value={service.scope} variant="prose" headingLevel={3} className="max-w-prose text-base leading-7 lg:col-span-2" />
          </div>
        </Section>
      ) : null}

      {service.process?.length ? (
        <Section headingId="service-process" surface="background">
          <div className="grid gap-6 lg:grid-cols-3 lg:gap-12">
            <h2 id="service-process" className="font-heading text-3xl leading-9 lg:text-4xl">Process</h2>
            <RichText value={service.process} variant="prose" headingLevel={3} className="max-w-prose text-base leading-7 lg:col-span-2" />
          </div>
        </Section>
      ) : null}

      {faqs.length ? (
        <FaqSection
          heading="Service FAQs"
          headingId="service-faqs"
          items={faqs}
          surface="card"
          anchor="faq"
        />
      ) : null}

      <Section headingId="service-cta" surface="primary">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-12">
          <div className="space-y-4 lg:sticky lg:top-32">
            <h2 id="service-cta" className="font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Explore {service.title?.toLowerCase()} for your project
            </h2>
            <p className="max-w-prose text-base leading-7">
              Use this development preview to check your project details. Nothing is sent or saved.
            </p>
          </div>
          <ContactFormContainer />
        </div>
      </Section>
    </article>
  );
}
