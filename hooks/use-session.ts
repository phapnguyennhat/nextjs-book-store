"use client";

import * as React from "react";

import { SessionContext } from "@/lib/session-context";

/** The signed-in user (undefined while loading, null when signed out) and a setter for sign-in/sign-out. */
export function useSession() {
  const session = React.useContext(SessionContext);
  if (!session)
    throw new Error("useSession must be used inside <SessionProvider>");
  return session;
}
