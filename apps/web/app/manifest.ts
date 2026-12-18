import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "پولیوا",
    short_name: "پولیوا",
    description: "اپ فارسی مدیریت مالی شخصی",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f3eb",
    theme_color: "#0b5d4b",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "/brand/pooliva-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/pooliva-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
