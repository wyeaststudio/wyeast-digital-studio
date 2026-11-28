import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceDetail } from '@/components/sections/service-detail';
import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbList, serviceJsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { isIndexableDeployment, resolveSite } from '@/lib/seo/site';
import { getService, getServiceSlugs } from '@/sanity/loaders/services';
import { getSiteSeo } from '@/sanity/loaders/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getServiceSlugs();
  return (slugs.length ? slugs : ['__placeholder__']).map((slug) => ({ slug }));
}

async function loadService(params: Props['params']) {
  const { slug } = await params;
  if (slug === '__placeholder__') notFound();
  const service = await getService(slug);
  if (!service) notFound();
  return { service, slug };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ service, slug }, settings] = await Promise.all([loadService(params), getSiteSeo()]);
  return buildMetadata({
    site: resolveSite(settings),
    path: `/services/${slug}`,
    title: service.title,
    seo: service.seo,
    indexable: isIndexableDeployment(),
  });
}

export default async function Page({ params }: Props) {
  const { service, slug } = await loadService(params);
  const path = `/services/${slug}`;
  return (
    <>
      <ServiceDetail service={service} />
      <JsonLd data={serviceJsonLd({ name: service.title, description: service.summary, path })} />
      <JsonLd data={service.title ? breadcrumbList([
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
        { name: service.title, path },
      ]) : null} />
    </>
  );
}
