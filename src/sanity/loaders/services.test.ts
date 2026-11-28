import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sanityFetch, sanityFetchPublished } from '../fetch';
import { SERVICE_QUERY, SERVICE_SLUGS_QUERY } from '../queries';
import { getService, getServiceSlugs } from './services';

vi.mock('../fetch', () => ({ sanityFetch: vi.fn(), sanityFetchPublished: vi.fn() }));
const mockFetch = vi.mocked(sanityFetch);

describe('service loaders [SERVICES-R2, SERVICES-R5, SERVICES-R8]', () => {
  beforeEach(() => vi.resetAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it('loads a service with detail and FAQ cache tags', async () => {
    const service = { _id: 'accessibility', title: 'Accessibility' };
    mockFetch.mockResolvedValueOnce(service);
    await expect(getService('accessibility')).resolves.toEqual(service);
    expect(mockFetch).toHaveBeenCalledWith({
      query: SERVICE_QUERY,
      params: { slug: 'accessibility' },
      tags: ['service', 'service:accessibility', 'faq'],
    });
  });

  it('can use the published-only fetch for crawlers', async () => {
    vi.mocked(sanityFetchPublished).mockResolvedValueOnce(null);
    await expect(getService('missing', { publishedOnly: true })).resolves.toBeNull();
    expect(sanityFetchPublished).toHaveBeenCalledWith({
      query: SERVICE_QUERY,
      params: { slug: 'missing' },
      tags: ['service', 'service:missing', 'faq'],
    });
  });

  it('loads build-time slugs with the collection tag', async () => {
    mockFetch.mockResolvedValueOnce(['accessibility', 'high-performance']);
    await expect(getServiceSlugs()).resolves.toEqual(['accessibility', 'high-performance']);
    expect(mockFetch).toHaveBeenCalledWith({ query: SERVICE_SLUGS_QUERY, tags: ['service'] });
  });

  it('uses repository-standard null and empty fallbacks', async () => {
    mockFetch.mockResolvedValueOnce(null).mockResolvedValueOnce([]);
    await expect(getService('missing')).resolves.toBeNull();
    await expect(getServiceSlugs()).resolves.toEqual([]);
  });

  it('logs failed fetches and returns null or empty slugs', async () => {
    const error = new Error('Sanity unavailable');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch.mockRejectedValueOnce(error).mockRejectedValueOnce(error);
    await expect(getService('accessibility')).resolves.toBeNull();
    await expect(getServiceSlugs()).resolves.toEqual([]);
    expect(log).toHaveBeenCalledWith('Failed to load service "accessibility" from Sanity', error);
    expect(log).toHaveBeenCalledWith('Failed to load service slugs from Sanity', error);
  });
});
