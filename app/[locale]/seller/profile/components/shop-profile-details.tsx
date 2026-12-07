"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { ShopForm } from "@/components/shop/shop-form";
import { Card, CardContent } from "@/components/ui/card";
import { useMyShop } from "@/hooks/use-my-shop";
import { useSession } from "@/hooks/use-session";

/** The store's public details, edited in place. SellerShell renders this only once the shop is loaded. */
export function ShopProfileDetails() {
  const t = useTranslations("Seller.profile");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { data: shop } = useMyShop();

  if (!user || !shop) return null;

  return (
    <Card className="mt-8 max-w-2xl">
      <CardContent>
        <ShopForm
          // keyed: a refetched shop gets a fresh form with its saved values
          key={shop.id}
          shop={shop}
          defaultEmail={user.email}
          submitLabel={t("submit")}
          onSaved={(saved) => {
            queryClient.setQueryData(["my-shop", locale], saved);
            toast.success(t("saved"));
          }}
        />
      </CardContent>
    </Card>
  );
}
