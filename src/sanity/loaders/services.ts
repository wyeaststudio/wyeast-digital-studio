import type { SERVICE_QUERY_RESULT, SERVICE_SLUGS_QUERY_RESULT } from '../../../sanity.types';
import { sanityFetch, sanityFetchPublished } from '../fetch';
import { SERVICE_QUERY, SERVICE_SLUGS_QUERY } from '../queries';

export async function getService(
  slug: string,
  { publishedOnly = false }: { publishedOnly?: boolean } = {},
): Promise<SERVICE_QUERY_RESULT> {
  try {
    const fetch = publishedOnly ? sanityFetchPublished : sanityFetch;
    return await fetch({
      query: SERVICE_QUERY,
      params: { slug },
      tags: ['service', `service:${slug}`, 'faq'],
    });
  } catch (error) {
    console.error(`Failed to load service "${slug}" from Sanity`, error);
    return null;
  }
}

export async function getServiceSlugs(): Promise<SERVICE_SLUGS_QUERY_RESULT> {
  try {
    return await sanityFetch({ query: SERVICE_SLUGS_QUERY, tags: ['service'] });
  } catch (error) {
    console.error('Failed to load service slugs from Sanity', error);
    return [];
  }
}
