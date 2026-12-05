import { Suspense } from "react";

import { VerifyEmailContent } from "./verify-email-content";

/** The token lives in ?token=, read in the browser; this boundary keeps the rest of the page static. */
export function VerifyEmail() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
