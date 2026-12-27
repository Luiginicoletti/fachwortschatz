"use client";

import { useRef, useState } from "react";
import {
  LibraryWorkbench,
  type LibraryTagRequest,
  type LibraryWorkbenchProps,
} from "@/components/library/library-workbench";
import { useI18n } from "@/i18n/provider";
import { ElementGrid, type ElementCardData } from "./element-grid";

export interface HomeLibraryProps {
  elements: ElementCardData[];
  library: Omit<LibraryWorkbenchProps, "basePath" | "tagRequest">;
  /** Remonta só a lista; os elementos 3D seguem vivos. */
  navigationKey: string;
}

/** Elementos em cima, Biblioteca embaixo: o elemento filtra a lista no lugar. */
export function HomeLibrary({
  elements,
  library,
  navigationKey,
}: HomeLibraryProps) {
  const { t } = useI18n();
  const libraryRef = useRef<HTMLElement>(null);
  const [tagRequest, setTagRequest] = useState<LibraryTagRequest | null>(null);

  const handleSelectElement = (tag: string) => {
    setTagRequest((previous) => ({ id: (previous?.id ?? 0) + 1, tag }));
    libraryRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <>
      <section aria-label={t.home.elementsLabel}>
        <ElementGrid elements={elements} onSelect={handleSelectElement} />
      </section>

      <section
        ref={libraryRef}
        id="biblioteca"
        aria-labelledby="home-library-title"
        className="scroll-mt-[68px] space-y-3.5"
      >
        <h2
          id="home-library-title"
          className="text-[19px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text-primary)]"
        >
          {t.home.libraryTitle}
        </h2>
        <LibraryWorkbench
          key={navigationKey}
          basePath="/"
          tagRequest={tagRequest}
          {...library}
        />
      </section>
    </>
  );
}
