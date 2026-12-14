import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('lottie-tools');

export default function LottieToolsPage() {
  return <HubPage hubId="lottie-tools" />;
}
