import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('design-tools');

export default function DesignToolsPage() {
  return <HubPage hubId="design-tools" />;
}
