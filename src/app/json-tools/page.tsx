import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('json-tools');

export default function JsonToolsPage() {
  return <HubPage hubId="json-tools" />;
}
