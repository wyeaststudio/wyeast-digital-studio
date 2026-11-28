import { FaqSection } from '@/components/sections/faq-section';
import { Section } from '@/components/sections/section';
import { SiteLink } from '@/components/layout/site-link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RichText } from '@/components/rich-text/rich-text';
import type { SERVICE_QUERY_RESULT } from '../../../sanity.types';

type Service = NonNullable<SERVICE_QUERY_RESULT>;

export function ServiceDetail({ service }: { service: Service }) {
  const ctaLabel = service.cta?.label?.trim() || 'Discuss this service';
  const faqs = (service.faqs ?? []).flatMap((faq) =>
    faq?.question && faq.answer
      ? [{ _id: faq._id, question: faq.question, answer: faq.answer }]
      : [],
  );

  return (
    <article>
      <Section headingId="service-title" surface="background">
        <div className="max-w-180 space-y-6">
          <h1 id="service-title" className="text-4xl font-bold leading-tight lg:text-6xl">{service.title}</h1>
          {service.summary && <p className="text-lg leading-8">{service.summary}</p>}
          <RichText
            value={service.introduction}
            variant="prose"
            headingLevel={2}
            className="text-base leading-7"
          />
        </div>
      </Section>

      {service.scope?.length ? (
        <Section headingId="service-scope" surface="card">
          <div className="max-w-180">
            <h2 id="service-scope" className="text-3xl font-bold">Scope and deliverables</h2>
            <RichText value={service.scope} variant="prose" headingLevel={3} className="mt-6" />
          </div>
        </Section>
      ) : null}

      {service.process?.length ? (
        <Section headingId="service-process" surface="background">
          <div className="max-w-180">
            <h2 id="service-process" className="text-3xl font-bold">Process</h2>
            <RichText value={service.process} variant="prose" headingLevel={3} className="mt-6" />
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

      <Section headingId="service-cta" surface="primary" className="py-8 lg:py-8">
        <div className="flex flex-col gap-6 rounded-xl p-8 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <h2 id="service-cta" className="max-w-180 text-2xl font-bold">
            Ready to talk about {service.title?.toLowerCase()}?
          </h2>
          <SiteLink
            href="/#booking"
            className={cn(buttonVariants({
              variant: 'outline',
              className: 'min-h-11 h-auto self-start whitespace-normal px-5 py-3 focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current lg:self-center',
            }))}
          >
            {ctaLabel}
          </SiteLink>
        </div>
      </Section>
    </article>
  );
}
