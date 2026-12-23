import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "mesailerim",
    short_name: "mesailerim",
    description: "Mesai saatini gir; gün, hafta ve ay toplamını gör.",
    lang: "tr",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#18181b",
    theme_color: "#18181b",
    icons: [
      { src: "/ikonlar/ikon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/ikonlar/ikon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/ikonlar/ikon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
