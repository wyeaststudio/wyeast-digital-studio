import { handleContactRequest } from '@/lib/contact-server';

export async function POST(request: Request) {
  return handleContactRequest(request);
}
