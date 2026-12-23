import { PREPUB } from '@/lib/prepub';

export function PrePubBanner() {
  if (!PREPUB) return null;
  return (
    <div className="border-b border-amber-300 bg-amber-50/80 text-amber-900">
      <div className="mx-auto max-w-5xl px-4 py-2 text-sm">
        This site describes the method, the datasets, the metrics and the code. The results are in the{' '}
        <a href="https://doi.org/10.3389/fgene.2026.1863100" rel="noopener" className="font-semibold underline">article</a>.
      </div>
    </div>
  );
}
