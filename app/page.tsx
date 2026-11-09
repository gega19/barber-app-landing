import Hero from '@/components/sections/Hero';
import Features from '@/components/sections/Features';
import HowItWorks from '@/components/sections/HowItWorks';
import CTA from '@/components/sections/CTA';
import TopBarbersAndWorkplaces from '@/components/sections/TopBarbersAndWorkplaces';

export default function Home() {
  return (
    <>
      <Hero />
      <div className="relative z-10">
        <TopBarbersAndWorkplaces />
      </div>
      <Features />
      <HowItWorks />
      <CTA />
    </>
  );
}

