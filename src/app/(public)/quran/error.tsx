"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StatePanel } from "@/components/ui/StatePanel";

export default function QuranError({ reset }: { reset: () => void }) {
  return (
    <Container className="py-800">
      <section aria-label="Quran route error">
        <StatePanel
          variant="error"
          title="The Quran reader could not load"
          description="No Quran content was loaded. You can try again or return to the Quran library."
        />
        <div className="mt-400 flex flex-wrap gap-200">
          <Button type="button" onClick={reset} variant="primary">
            Try again
          </Button>
          <a
            href="/quran"
            className="interactive inline-flex items-center justify-center rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-button-md text-brand-forest shadow-card hover:border-brand-primary hover:bg-state-hover"
          >
            Back to the Quran
          </a>
        </div>
      </section>
    </Container>
  );
}
