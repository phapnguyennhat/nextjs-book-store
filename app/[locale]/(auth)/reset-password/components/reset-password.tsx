import { Suspense } from "react";

import { ResetPasswordContent } from "./reset-password-content";

/** The token lives in ?token=, read in the browser; this boundary keeps the rest of the page static. */
export function ResetPassword() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
