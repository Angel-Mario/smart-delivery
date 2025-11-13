import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/",
        destination: "/login",
        permanent: false, // o true si quieres redirección 301
      },
      // {
      //   source: "/delivery",
      //   destination: "/delivery/dashboard",
      //   permanent: false,
      // },
      //  {
      //   source: "/delivery/:path*", // redirige también subrutas
      //   destination: "/",
      //   permanent: false,
      // },
      // {
      //   source: "/delivery/:path*", // redirige también subrutas
      //   destination: "/",
      //   permanent: false,
      // },
    ];
  },
};

export default nextConfig;
