import { cn } from "@/lib/utils";

import { gutter } from "../../lib/gutter";
import { CheckoutAddress } from "./checkout-address";
import { CheckoutSummary } from "./checkout-summary";

/** Delivery address on the left, order summary on the right. */
export function CheckoutContent() {
  return (
    <section
      className={cn(
        gutter,
        "grid items-start gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_22rem]",
      )}
    >
      <CheckoutAddress />
      <CheckoutSummary />
    </section>
  );
}
