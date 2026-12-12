"use client";

import type { ReactNode } from "react";
import { FotoBrowseProvider } from "@/contexts/FotoBrowseContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { LoginModalProvider } from "@/contexts/LoginModalContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <LoginModalProvider>
        <FotoBrowseProvider>{children}</FotoBrowseProvider>
      </LoginModalProvider>
    </AuthProvider>
  );
}
