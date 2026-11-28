import { defineField } from 'sanity';
import { defineBlock } from './define-block';

export const contactSection = defineBlock({
  name: 'contactSection',
  title: 'Contact form section',
  defaultSurface: 'background',
  surfaces: ['background', 'card', 'primary'],
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'intro',
      title: 'Introduction',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(240),
    }),
  ],
});
