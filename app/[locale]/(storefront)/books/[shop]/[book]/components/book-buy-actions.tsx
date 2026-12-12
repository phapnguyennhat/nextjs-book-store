"use client";

import * as React from "react";
import { ShoppingCartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/storefront/quantity-stepper";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAddToCart } from "@/hooks/use-cart";
import { useSession } from "@/hooks/use-session";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/error-text";

/** Quantity, Add to cart and Buy now. Requires sign-in; disabled when out of stock. */
export function BookBuyActions({
  bookId,
  stock,
}: {
  bookId: number;
  stock: number;
}) {
  const t = useTranslations("BookPage");
  const te = useTranslations("Errors");
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useSession();
  const add = useAddToCart();
  const [quantity, setQuantity] = React.useState(1);
  const [pendingAction, setPendingAction] = React.useState<
    "add" | "buy" | null
  >(null);
  const soldOut = stock <= 0;

  async function submit(action: "add" | "buy") {
    if (user === null) {
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user === undefined || soldOut || add.isPending) return;

    setPendingAction(action);
    try {
      await add.mutateAsync({ bookId, quantity });
      if (action === "buy") {
        router.push("/cart");
      } else {
        toast.success(t("addedToCart"));
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
        router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(errorText(error, te));
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {!soldOut && (
        <QuantityStepper
          value={quantity}
          max={stock}
          onChange={setQuantity}
          disabled={add.isPending}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={soldOut || add.isPending || user === undefined}
          onClick={() => void submit("add")}
        >
          {pendingAction === "add" ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <ShoppingCartIcon aria-hidden="true" data-icon="inline-start" />
          )}
          {t("addToCart")}
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={soldOut || add.isPending || user === undefined}
          onClick={() => void submit("buy")}
        >
          {pendingAction === "buy" && <Spinner data-icon="inline-start" />}
          {t("buyNow")}
        </Button>
      </div>
    </div>
  );
}
