import { AppRoute } from '../types/travel';
import { CinematicVideo } from '../components/CinematicVideo';
import { VideoGallerySection } from '../components/VideoGallerySection';

interface FilmsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function FilmsPage({ onNavigate }: FilmsPageProps) {
  return (
    <div className="min-h-screen bg-[#101820] text-white">
      <section className="relative flex min-h-[52svh] items-end overflow-hidden pb-14 pt-32">
        <CinematicVideo
          videoUrl="https://videos.pexels.com/video-files/19400737/19400737-uhd_3840_2160_25fps.mp4"
          posterUrl="https://images.pexels.com/photos/27151258/pexels-photo-27151258.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
          alt="WANDER Travel Films"
          priority
          className="absolute inset-0 h-full w-full"
        />
        <div className="cinema-overlay absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
            WANDER Cinema Archive
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-light tracking-[-0.03em] text-white sm:text-6xl">
            Cinematic <span className="font-serif italic text-[#8198A8]">Travel Films</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed font-light text-white/80 sm:text-lg">
            Real licensed 4K &amp; HD travel footage capturing drone aerials, alpine lakes,
            waterfalls, winter snowfall, trekking, heritage architecture, and coastal resorts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10 lg:px-14">
        <VideoGallerySection onNavigate={onNavigate} showAllFilters />
      </section>
    </div>
  );
}
