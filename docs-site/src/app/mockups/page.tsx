import type { Metadata } from 'next';
import { Mockups } from '@/components/landing/Mockups';

// A screenshot sheet for the widgets. Not linked from the site and not indexed.
export const metadata: Metadata = {
  title: 'Widget mockups',
  robots: { index: false, follow: false },
};

export default function MockupsPage() {
  return <Mockups />;
}
