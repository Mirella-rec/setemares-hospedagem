import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Suítes Sete Mares · Temporada no Guarujá",
    short_name: "Sete Mares",
    description: "Suítes e casas de temporada a 5 minutos da Praia da Enseada, no Guarujá – SP.",
    start_url: "/",
    display: "standalone",
    lang: "pt-BR",
    background_color: "#fffcf5",
    theme_color: "#38b7fe",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
