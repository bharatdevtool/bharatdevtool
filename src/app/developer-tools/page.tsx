import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('developer-tools');

export default function DeveloperToolsPage() {
  return <HubPage hubId="developer-tools" />;
}
