import type { Metadata } from 'next';
import MirrorExperience from '@/components/sections/MirrorExperience';
import CTA from '@/components/sections/CTA';
import TopBarbersAndWorkplaces from '@/components/sections/TopBarbersAndWorkplaces';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <>
      <MirrorExperience />
      <div className="relative z-10">
        <TopBarbersAndWorkplaces />
      </div>
      <CTA />
    </>
  );
}

