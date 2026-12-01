import { defineArrayMember, defineField, defineType } from 'sanity';
import { defineBlock } from './define-block';
import { faqAnswerBlock } from './faq-answer';

export const richTextBody = defineType({
  name: 'richTextBody',
  title: 'Rich text',
  type: 'array',
  of: [
    defineArrayMember({
      ...faqAnswerBlock,
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
      ],
    }),
  ],
});

export const richTextSection = defineBlock({
  name: 'richTextSection',
  title: 'Rich text',
  defaultSurface: 'background',
  surfaces: ['background', 'card', 'primary'],
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', validation: (rule) => rule.max(80) }),
    defineField({
      name: 'contentAlignment',
      title: 'Content alignment',
      type: 'string',
      options: { list: [{ title: 'Centered', value: 'centered' }, { title: 'Left', value: 'left' }], layout: 'radio' },
      validation: (rule) => rule.custom((value) =>
        value === undefined || value === 'centered' || value === 'left' ? true : 'Choose centered or left alignment.'),
    }),
    defineField({
      name: 'showGradientPattern',
      title: 'Show gradient and decorative pattern',
      description: 'Shows the hero gradient and pattern on the primary surface only.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'body', title: 'Body', type: 'richTextBody', validation: (rule) => rule.required().min(1) }),
  ],
});
