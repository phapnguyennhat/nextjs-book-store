"use client";

import {
  BanIcon,
  CircleCheckIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  LockIcon,
  LockOpenIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ShopRow } from "@/lib/api/admin";

import type { ShopAction } from "../lib/shop-action";

/** ⋮ menu: details, approve, reject, lock/unlock. Approve and reject only for pending shops. */
export function ShopRowMenu({
  row,
  onDetail,
  onAction,
}: {
  row: ShopRow;
  onDetail: () => void;
  onAction: (action: ShopAction) => void;
}) {
  const t = useTranslations("AdminShops");
  const pending = row.status === "PENDING"; // the backend only reviews pending KYCs

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label={t("actionsFor", { name: row.shopName })}
      >
        <EllipsisVerticalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onDetail}>
            <EyeIcon />
            {t("actions.detail")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={!pending}
            onClick={() => onAction({ type: "approve", row })}
          >
            <CircleCheckIcon />
            {t("actions.approve")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!pending}
            variant="destructive"
            onClick={() => onAction({ type: "reject", row })}
          >
            <BanIcon />
            {t("actions.reject")}
          </DropdownMenuItem>
          {row.locked ? (
            <DropdownMenuItem onClick={() => onAction({ type: "unlock", row })}>
              <LockOpenIcon />
              {t("actions.unlock")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onAction({ type: "lock", row })}
            >
              <LockIcon />
              {t("actions.lock")}
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
