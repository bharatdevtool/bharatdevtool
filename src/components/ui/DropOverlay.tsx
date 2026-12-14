'use client';

import { UploadCloud } from 'lucide-react';

/** Full-page hint shown while a file is dragged over a tool (see useFileDrop). */
export default function DropOverlay({ active, label }: { active: boolean; label: string }) {
  if (!active) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm pointer-events-none"
      aria-hidden="true"
    >
      <div className="m-6 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary bg-card px-10 py-8 text-center shadow-lg">
        <UploadCloud className="h-10 w-10 text-primary" />
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">It stays in your browser. Nothing is uploaded.</p>
      </div>
    </div>
  );
}
