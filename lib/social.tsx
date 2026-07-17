/**
 * Sorgente unica dei link social La Fenice.
 * Importato da Footer e BrandsMarquee così aggiornare un URL = 1 punto.
 */

import {
  type SocialItem,
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/ui/social-media";

export const SOCIAL_ITEMS: SocialItem[] = [
  {
    href: "https://www.instagram.com/lafenice_official/",
    ariaLabel: "Instagram La Fenice",
    tooltip: "Instagram",
    Icon: InstagramIcon,
    // Color usato solo nel tooltip (singolo hex)
    color: "#d6249f",
    // Fill hover = gradient ufficiale Instagram (giallo → arancione → rosa → viola)
    background:
      "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
  },
  {
    href: "https://www.tiktok.com/@lafenice_official",
    ariaLabel: "TikTok La Fenice",
    tooltip: "TikTok",
    Icon: TikTokIcon,
    color: "#000000",
  },
  {
    href: "https://www.youtube.com/channel/UCr5PSW-hodx8JG1mTM_9yJA",
    ariaLabel: "YouTube La Fenice",
    tooltip: "YouTube",
    Icon: YouTubeIcon,
    color: "#cf0a0a",
  },
  // LinkedIn — verrà aggiunto quando Carmine fornirà l'URL
];
