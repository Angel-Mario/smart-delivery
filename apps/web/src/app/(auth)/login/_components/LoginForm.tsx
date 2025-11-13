"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type z from "zod";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
  Input,
} from "@/components/ui";
import { Spinner } from "@/components/ui/spinner";
import { LoginSchema } from "@/schemas";

export const LoginForm = () => {
  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const { signIn } = useAuthActions();
  const user = useQuery(api.users.currentUser);
  const { isLoading, isAuthenticated } = useConvexAuth();
  const router = useRouter();

  useEffect(() => {
    if (user?.role === "admin") {
      cookieStore.set("role", "admin");
    }
    if (user?.role === "delivery") {
      cookieStore.set("role", "delivery");
    }
  }, [user]);

  //

  async function onSubmit(data: z.infer<typeof LoginSchema>) {
    try {
      await signIn("password", { ...data, flow: "signIn" });

      const cookie = await cookieStore.get("role");
      if (user?.role === "admin") {
        router.push("/admin/dashboard");
      }
      if (user?.role === "delivery") {
        router.push("/delivery/dashboard");
      }

      if (cookie) {
        if (cookie.value === "admin") router.push("/admin/dashboard");
        if (cookie.value === "delivery") router.push("/delivery/dashboard");
      }

      // await fetch("/api/session/attach-role", { method: "POST" });
    } catch (error) {
      console.error("Login error:", error);
      form.setError("root", {
        type: "server",
        message: "Usuario o Contraseña incorrectos",
      });
    }
  }

  return (
    <Card className="relative rounded-2xl border-0  px-4 opacity-75 backdrop-blur-lg">
      <CardHeader>
        <CardTitle className="select-none p-2 text-center font-bold text-4xl">
          Login
          {/* Login {JSON.stringify(user?.email) + "Email"} */}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-2">
        {isLoading ? <Spinner /> : null}
        <form
          className="min-h-54 w-full space-y-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <Field>
            <FieldLabel>Correo Electrónico</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="email"
                render={({ field }) => (
                  <Input placeholder="correo@gmail.com" {...field} />
                )}
              />
              <FieldError
                errors={
                  form.formState.errors.email
                    ? [form.formState.errors.email]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Contraseña</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="password"
                render={({ field }) => (
                  <Input placeholder="********" type="password" {...field} />
                )}
              />
              <FieldError
                errors={
                  form.formState.errors.password
                    ? [form.formState.errors.password]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          <FieldError
            errors={
              form.formState.errors.root
                ? [form.formState.errors.root]
                : undefined
            }
          />
          <Button
            className="w-full cursor-pointer"
            type="submit"
            variant={form.formState.isValid ? "default" : "secondary"}
          >
            Iniciar sesión
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
