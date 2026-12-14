import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('image-tools');

export default function ImageToolsPage() {
  return <HubPage hubId="image-tools" />;
}
