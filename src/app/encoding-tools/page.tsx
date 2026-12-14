import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('encoding-tools');

export default function EncodingToolsPage() {
  return <HubPage hubId="encoding-tools" />;
}
