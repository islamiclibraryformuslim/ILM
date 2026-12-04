import { Card } from "@/components/ui/Card";
import type { QuranProvenanceReadModel } from "@/modules/quran/read-models";

export function QuranProvenance({ provenance }: { provenance: QuranProvenanceReadModel }) {
  return (
    <section aria-label="Source provenance" data-quran-provenance>
      <Card>
        <p className="text-caption-3 uppercase tracking-[0.18em] text-brand-gold-accessible">Source provenance</p>
        <h2 className="mt-100 text-heading-6 text-brand-forest">{provenance.title}</h2>
        <dl className="mt-200 grid gap-100 text-body-6 text-brand-muted">
          <div>
            <dt className="text-caption-4 uppercase tracking-[0.14em]">Provider</dt>
            <dd className="mt-50 text-brand-charcoal">{provenance.provider}</dd>
          </div>
          <div>
            <dt className="text-caption-4 uppercase tracking-[0.14em]">License</dt>
            <dd className="mt-50 text-brand-charcoal">{provenance.license}</dd>
          </div>
          <div>
            <dt className="text-caption-4 uppercase tracking-[0.14em]">Numbering</dt>
            <dd className="mt-50">{provenance.numberingConvention}</dd>
          </div>
          <div>
            <dt className="text-caption-4 uppercase tracking-[0.14em]">Bismillah</dt>
            <dd className="mt-50">{provenance.bismillahConvention}</dd>
          </div>
        </dl>
        <a
          href={provenance.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="interactive mt-300 inline-block text-caption-4 text-brand-primary underline underline-offset-4 hover:text-brand-primary-dark"
        >
          Source reference
        </a>
        <ul className="mt-300 space-y-200 border-t border-brand-line pt-200">
          {provenance.sources.map((source) => (
            <li key={source.file} className="text-caption-4 text-brand-muted">
              <span className="font-medium text-brand-forest">{source.file}</span>
              <span className="mt-50 block break-all font-mono text-[0.65rem]">{source.sha256}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
