"use client";

import { useConvexAuth } from "convex/react";

export default function LoginStatus() {
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading)
    return (
      <div className="absolute inset-0 z-10 h-12  flex items-center justify-center rounded-2xl bg-black/50">
        <span className="animate-pulse text-white">Cargando...</span>
      </div>
    );
  else if (isAuthenticated)
    return (
      <div className="absolute inset-0 z-10 h-12 flex items-center justify-center rounded-2xl bg-green-600/75">
        <span className="animate-pulse text-white">¡Autenticado!</span>
      </div>
    );
  else if (!isAuthenticated)
    return (
      <div className="inset-0 z-10 flex items-center h-12 justify-center rounded-2xl bg-red-600/75">
        <span className="animate-pulse text-white">¡No Autenticado!</span>
      </div>
    );
}
