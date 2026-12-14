import type { Metadata } from 'next';
import { generateToolMetadata } from '@/config/seo';
import LottiePlayerClient from '../lottie-player/LottiePlayerClient';

export const metadata: Metadata = generateToolMetadata('add-audio-to-lottie');

// The Lottie player with its Audio tab open: add, replace or remove a sound track.
export default function AddAudioToLottiePage() {
  return <LottiePlayerClient toolId="add-audio-to-lottie" initialInspectorTab="audio" />;
}
