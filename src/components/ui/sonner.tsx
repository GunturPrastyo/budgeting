"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      offset={{ bottom: 76 }}
      mobileOffset={{ bottom: 76 }}
      richColors
      closeButton={false}
      duration={3500}
      toastOptions={{
        classNames: {
          toast: "rounded-2xl font-sans text-xs font-medium shadow-lg",
        },
      }}
    />
  );
}
