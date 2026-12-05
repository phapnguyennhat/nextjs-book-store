"use client";

import * as React from "react";

import type { User } from "@/lib/api/auth";

/** undefined while loading, null when signed out. */
export type Session = {
  user: User | null | undefined;
  /** Sign-in, sign-up and sign-out report the new user here so the persistent header updates at once. */
  setUser: (user: User | null) => void;
};

/** Filled by SessionProvider; read with useSession(). */
export const SessionContext = React.createContext<Session | null>(null);
