import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar sesión | Smart Delivery",
};

import { LoginForm } from "./_components/LoginForm";

export default function Page() {
  return <LoginForm />;
}
