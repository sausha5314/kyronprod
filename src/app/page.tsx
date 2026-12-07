import { StudioUIProvider } from '@/components/providers/StudioUIProvider';
import { ScrollProgressBar } from '@/components/layout/ScrollProgressBar';
import { StackRailNav } from '@/components/layout/StackRailNav';
import { SiteNav } from '@/components/layout/SiteNav';
import { MobileMenuOverlay } from '@/components/layout/MobileMenuOverlay';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { StudioDrawer } from '@/components/layout/StudioDrawer';
import { ChromeBotOverlay } from '@/components/three/ChromeBotOverlay';
import { HeroShowcase } from '@/components/three/HeroShowcase';
import { StageBridge } from '@/components/sections/StageBridge';
import { StudioStackDeck } from '@/components/sections/StudioStackDeck';
import { AboutSection } from '@/components/sections/AboutSection';
import { TeamSection } from '@/components/sections/TeamSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { ClientsMarqueeSection } from '@/components/sections/ClientsMarqueeSection';
import { EnquirySection } from '@/components/sections/EnquirySection';
import { FaqSection } from '@/components/sections/FaqSection';
import { GalleryLightbox } from '@/components/sections/GalleryLightbox';

export default function HomePage() {
  return (
    <StudioUIProvider>
      <ScrollProgressBar />
      <StackRailNav />
      <ChromeBotOverlay />
      <SiteNav />
      <MobileMenuOverlay />
      <HeroShowcase />
      <div id="landing">
        <StageBridge />
        <StudioStackDeck>
          <AboutSection />
          <TeamSection />
          <ProjectsSection />
          <ServicesSection />
          <ClientsMarqueeSection />
          <EnquirySection />
          <FaqSection />
          <SiteFooter />
        </StudioStackDeck>
      </div>
      <StudioDrawer />
      <GalleryLightbox />
    </StudioUIProvider>
  );
}
