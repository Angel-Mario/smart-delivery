import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // obtiene el token (si hay una sesión válida)
  const token = await convexAuthNextjsToken();
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const convexClient = new ConvexHttpClient(
      process.env.NEXT_PUBLIC_CONVEX_URL || ""
    );
    // autentica el ConvexHttpClient con el token
    convexClient.setAuth(token);

    // consulta segura al backend (autenticada)
    const user = await convexClient.query(api.users.currentUser);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const role = user.role ?? "";

    // Determinar el dashboard según el rol
    let redirectUrl = "/login"; // fallback por defecto
    if (role === "admin") {
      redirectUrl = "/admin/dashboard";
    } else if (role === "delivery") {
      redirectUrl = "/delivery/dashboard";
    }

    // crea respuesta con redirección y coloca cookie HttpOnly con el role
    const res = NextResponse.redirect(new URL(redirectUrl, req.url));

    // Ajusta opciones de la cookie según tu entorno (secure en prod)
    res.cookies.set({
      name: "role",
      value: String(role),
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 semana, ajustar si quieres
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch (err) {
    console.error("attach-role error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
