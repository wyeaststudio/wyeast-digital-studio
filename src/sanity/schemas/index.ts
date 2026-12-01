import { faq } from './documents/faq';
import { page } from './documents/page';
import { service } from './documents/service';
import { testimonial } from './documents/testimonial';
import { iconName } from './objects/icon-name';
import { ctaBannerSection } from './objects/cta-banner-section';
import { contactSection } from './objects/contact-section';
import { featureGridSection } from './objects/feature-grid-section';
import { gradientHeroSection } from './objects/gradient-hero-section';
import { heroSection } from './objects/hero-section';
import { pageSections } from './objects/page-sections';
import { processStepsSection } from './objects/process-steps-section';
import { richTextBody, richTextSection } from './objects/rich-text-section';
import { splitTextSection } from './objects/split-text-section';
import { testimonialsSection } from './objects/testimonials-section';
import { trustBarSection } from './objects/trust-bar-section';
import { faqAnswer } from './objects/faq-answer';
import { faqSection } from './objects/faq-section';
import { navItem, labelledLink } from './objects/nav-item';
import { seo } from './objects/seo';
import { siteLink } from './objects/site-link';
import { socialLink } from './objects/social-link';
import { singletonTypes } from './singletons';

export const schemaTypes = [
  ...singletonTypes,
  page,
  service,
  faq,
  testimonial,
  iconName,
  pageSections,
  heroSection,
  gradientHeroSection,
  trustBarSection,
  featureGridSection,
  ctaBannerSection,
  contactSection,
  processStepsSection,
  richTextBody,
  richTextSection,
  splitTextSection,
  testimonialsSection,
  seo,
  faqAnswer,
  faqSection,
  siteLink,
  labelledLink,
  navItem,
  socialLink,
];
