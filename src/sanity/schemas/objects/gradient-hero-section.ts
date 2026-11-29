import { defineField } from 'sanity';
import { defineBlock } from './define-block';

export const gradientHeroSection = defineBlock({
  name: 'gradientHeroSection',
  title: 'Gradient hero',
  fields: [
    defineField({ name: 'body', title: 'Introduction', type: 'richTextBody' }),
  ],
});
