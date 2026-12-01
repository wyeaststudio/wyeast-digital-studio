import { defineArrayMember, defineField } from 'sanity';
import { defineBlock } from './define-block';

export const splitTextSection = defineBlock({
  name: 'splitTextSection',
  title: 'Split text',
  defaultSurface: 'background',
  surfaces: ['background', 'card', 'primary'],
  fields: [
    defineField({
      name: 'items',
      title: 'Columns',
      type: 'array',
      of: [defineArrayMember({
        name: 'splitTextItem',
        type: 'object',
        fields: [
          defineField({ name: 'heading', title: 'Heading', type: 'string', validation: (rule) => rule.required().max(80) }),
          defineField({ name: 'body', title: 'Body', type: 'richTextBody', validation: (rule) => rule.required().min(1) }),
        ],
        preview: { select: { title: 'heading' } },
      })],
      validation: (rule) => rule.required().min(2).max(2),
    }),
  ],
});
