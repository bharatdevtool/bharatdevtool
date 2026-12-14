import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('qr-code-tools');

export default function QrCodeToolsPage() {
  return <HubPage hubId="qr-code-tools" />;
}
