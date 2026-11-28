"use client";

import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* Kinyarwanda: the words come from the translation files. */
export function Translated() {
  return (
    <div lang="rw">
      <ErrorPage
        titleAs="h2"
        kind="not-found"
        code="Ikosa 404"
        title="Iyi paji ntibonetse"
        description="Iyi paji ishobora kuba yarimuwe, cyangwa aderesi ikaba itari yo. Reba aderesi, cyangwa usubire aho wari uri."
        actions={
          <>
            <Button variant="outline" leadingIcon="arrow-left">Subira inyuma</Button>
            <Button leadingIcon="home">Jya ku rupapuro rw'ibanze</Button>
          </>
        }
      />
    </div>
  );
}
