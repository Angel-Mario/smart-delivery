import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isSignInPage = createRouteMatcher(["/login"]);
const isAdminRoute = createRouteMatcher(["/admin/(.*)"]);
const isDeliveryRoute = createRouteMatcher(["/delivery/(.*)"]);
const isProtectedRoute = createRouteMatcher(["/((?!login).*)"]);
const isHomePage = createRouteMatcher(["/", "/admin", "/delivery"]);

export default convexAuthNextjsMiddleware(
  async (request, { convexAuth }) => {
    const isAuthenticated = await convexAuth.isAuthenticated();

    // lee el role directamente de la cookie que escribimos antes
    const roleCookie = request.cookies.get("role")?.value;

    // Redirigir usuario autenticado desde login a su dashboard
    // if (isSignInPage(request) && isAuthenticated) {
    //   if (roleCookie === "admin") {
    //     return nextjsMiddlewareRedirect(request, "/admin/dashboard");
    //   }
    //   if (roleCookie === "delivery") {
    //     return nextjsMiddlewareRedirect(request, "/delivery/dashboard");
    //   }

    //   // return nextjsMiddlewareRedirect(request, "/");
    // }
    // // Redirigir usuario no autenticado a login
    if (isProtectedRoute(request) && !isAuthenticated) {
      return nextjsMiddlewareRedirect(request, "/login");
    }

    // Si está autenticado y accede a /, redirigir según rol
    if (isHomePage(request) && isAuthenticated) {
      if (roleCookie === "admin") {
        return nextjsMiddlewareRedirect(request, "/admin/dashboard");
      }
      if (roleCookie === "delivery") {
        return nextjsMiddlewareRedirect(request, "/delivery/dashboard");
      }
    }

    // Proteger rutas de admin - solo role admin
    if (isAdminRoute(request) && isAuthenticated) {
      if (roleCookie !== "admin") {
        return nextjsMiddlewareRedirect(request, "/login");
      }
    }

    // Proteger rutas de delivery - solo role delivery
    if (isDeliveryRoute(request) && isAuthenticated) {
      if (roleCookie !== "delivery") {
        return nextjsMiddlewareRedirect(request, "/login");
      }
    }
  },
  { cookieConfig: { maxAge: 60 * 60 * 24 * 7 } }
);

export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
