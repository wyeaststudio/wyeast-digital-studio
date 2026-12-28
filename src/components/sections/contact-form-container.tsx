import { isContactDeliveryConfigured } from '@/lib/contact-server';
import { ContactFormClient } from './contact-form-client';

export function ContactFormContainer() {
  return <ContactFormClient deliveryAvailable={isContactDeliveryConfigured()} />;
}
