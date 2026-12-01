import { defineArrayMember, defineField, defineType } from 'sanity';
import { isValidPageSlug, seoDescriptionWarning, uniqueRefs } from '../../validation';

export const service = defineType({
  name: 'service',
  type: 'document',
  title: 'Service',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 60 },
      description: 'One lowercase path segment under /services/.',
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            value === undefined || isValidPageSlug(value.current)
              ? true
              : 'Use 1-60 lowercase letters or digits separated by single hyphens, and avoid reserved paths.',
          ),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      description: 'Short overview for cards and metadata.',
      validation: (rule) => [
        rule.required().min(70).max(300).error(),
        rule.custom(seoDescriptionWarning).warning(),
      ],
    }),
    defineField({
      name: 'introduction',
      title: 'Introduction',
      type: 'richTextBody',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'benefits',
      title: 'Client benefits',
      type: 'richTextBody',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'scope',
      title: 'Scope / deliverables',
      type: 'richTextBody',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'process',
      title: 'Process',
      type: 'richTextBody',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'faqs',
      title: 'Service FAQs',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'faq' }] })],
      validation: (rule) => rule.required().min(1).max(12).custom(uniqueRefs),
    }),
    defineField({
      name: 'cta',
      title: 'Call to action',
      type: 'labelledLink',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo' }),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current' },
    prepare: ({ title, slug }) => ({
      title: title ?? 'Untitled service',
      subtitle: slug ? `/services/${slug}` : 'No slug',
    }),
  },
});
