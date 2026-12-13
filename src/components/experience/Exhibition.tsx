import { ExhibitionNavigation } from "@/components/navigation/ExhibitionNavigation";
import { Entrance } from "./Entrance";
import { LivingSpaces } from "./LivingSpaces";
import { WorkingSpaces } from "./WorkingSpaces";
import { Materials } from "./Materials";
// import { DesignExplorations } from "./DesignExplorations";
import { AboutFiora } from "./AboutFiora";
import { Contact } from "./Contact";
import { Footer } from "./Footer";

/** The whole journey, in order: Entrance → Living → Working → Materials → Explorations → About → Contact. */
export function Exhibition() {
  return (
    <>
      <ExhibitionNavigation />
      <main id="main">
        <Entrance />
        <LivingSpaces />
        <WorkingSpaces />
        <Materials />
        {/* <DesignExplorations /> */}
        <AboutFiora />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
