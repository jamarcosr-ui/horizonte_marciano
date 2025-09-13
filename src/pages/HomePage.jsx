import React from 'react';
import NewsSection from '../components/NewsSection';
import TimelineSection from '../components/TimelineSection';
import MissionsSection from '../components/MissionsSection';
import Aside from '../components/Aside';

const HomePage = React.forwardRef(({
  T,
  lang,
  getImage,
  timelineEvents,
  martianInfo,
  refs
}, ref) => {
  return (
    <main className="container-page px-6 grid lg:grid-cols-3 gap-x-12">
      <div className="lg:col-span-2 space-y-12 py-8">
        <NewsSection ref={refs.refNews} T={T} lang={lang} getImage={getImage} />
        <TimelineSection ref={refs.refTimeline} T={T} timelineEvents={timelineEvents} />
        <MissionsSection ref={refs.refMissions} T={T} lang={lang} />
      </div>
      <div className="hidden lg:block lg:col-span-1 py-8">
        <div className="sticky top-28 z-30">
          <Aside 
            T={T} 
            challengesRef={refs.refChallenges}
            martianInfo={martianInfo}
          />
        </div>
      </div>
    </main>
  );
});

export default HomePage;