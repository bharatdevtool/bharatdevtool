import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('pdf-tools');

export default function PdfToolsPage() {
  return <HubPage hubId="pdf-tools" />;
}
