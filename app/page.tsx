import { HeroIntro } from "@/components/HeroIntro";
import { NavBar } from "@/components/NavBar";
import { BentornatoBar } from "@/components/BentornatoBar";
import { ManifestoDisplay } from "@/components/ManifestoDisplay";
import { Manifesto } from "@/components/Manifesto";
import { ComeFunziona } from "@/components/ComeFunziona";
import { Diagnostico } from "@/components/Diagnostico";
import { ProductsGallery } from "@/components/ProductsGallery";
import { Pagelle } from "@/components/Pagelle";
import { Tutorial } from "@/components/Tutorial";
import { ProfiloDiCura } from "@/components/ProfiloDiCura";
import { ChiSiamo } from "@/components/ChiSiamo";
import { Contatti } from "@/components/Contatti";
import { BrandsMarquee } from "@/components/BrandsMarquee";
import { Footer } from "@/components/Footer";
import { SplashGate } from "@/components/SplashIntro";
import { StickyStackPair } from "@/components/StickyStackPair";

export default function HomePage() {
  return (
    <SplashGate>
      <main className="relative">
        <NavBar />
        {/* Saluto utente loggato — appare solo se authenticated */}
        <BentornatoBar />
        <HeroIntro />
        {/* Sticky stack: ManifestoDisplay viene "spinto sotto" dal Manifesto */}
        <StickyStackPair>
          <ManifestoDisplay />
          <Manifesto />
        </StickyStackPair>
        {/* Punto 1 — Il metodo prima dei prodotti */}
        <ComeFunziona />
        <Diagnostico />
        <ProductsGallery />
        <Pagelle />
        <Tutorial />
        <ProfiloDiCura />
        <ChiSiamo />
        <Contatti />
        <BrandsMarquee />
        <Footer />
      </main>
    </SplashGate>
  );
}
