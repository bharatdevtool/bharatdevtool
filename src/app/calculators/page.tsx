import type { Metadata } from 'next';
import { generateHubMetadata } from '@/config/seo';
import HubPage from '@/components/layout/HubPage';

export const metadata: Metadata = generateHubMetadata('calculators');

export default function CalculatorsPage() {
  return <HubPage hubId="calculators" />;
}
