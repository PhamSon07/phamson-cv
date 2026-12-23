import { useState } from 'react';
import profileJson from './data/profile.json';
import projectsJson from './data/projects.json';
import gamesJson from './data/games.json';
import type { CatalogFilterState, KindFilter, ProfileData, WorkItem } from './types/portfolio';
import { mergeCatalog } from './lib/catalog';
import { SkyHero } from './components/SkyHero';
import { FeaturedCard } from './components/FeaturedCard';
import { ShowcaseGrid } from './components/ShowcaseGrid';
import { AboutBand } from './components/AboutBand';
import { CsdlStudyBox } from './components/CsdlStudyBox';
import { ContactAndFooter } from './components/ContactAndFooter';
import { WorkDetailDialog } from './components/WorkDetailDialog';
import { GamePlayerDialog } from './components/GamePlayerDialog';

const profile = profileJson as ProfileData;
const projects = projectsJson as WorkItem[];
const games = gamesJson as WorkItem[];
const catalog = mergeCatalog(projects, games);
const featuredItem = catalog.find((item) => item.featured) ?? catalog[0] ?? null;
const firstPlayable = catalog.find((item) => item.playable.mode !== 'none') ?? null;

export function App() {
  const [filter, setFilter] = useState<CatalogFilterState>({
    kind: 'all',
    tag: null,
    query: '',
  });
  const [detailItem, setDetailItem] = useState<WorkItem | null>(null);
  const [playerItem, setPlayerItem] = useState<WorkItem | null>(null);

  const counts: Record<KindFilter, number> = {
    all: catalog.length,
    game: games.length,
    project: projects.length,
    playable: catalog.filter((item) => item.playable.mode !== 'none').length,
  };

  function handleSelectKind(kind: KindFilter) {
    setFilter((prev) => ({ ...prev, kind, tag: null }));
  }

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <a
        href="#du-an-game"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Chuyển tới danh mục dự án và game
      </a>

      <SkyHero
        profile={profile}
        activeFilter={filter.kind}
        counts={counts}
        onSelectFilter={handleSelectKind}
        onPlayFeatured={() => {
          if (firstPlayable) {
            setPlayerItem(firstPlayable);
          }
        }}
        hasPlayable={firstPlayable !== null}
      />

      <main>
        {featuredItem && (
          <FeaturedCard
            item={featuredItem}
            onOpenDetail={setDetailItem}
            onOpenPlayer={setPlayerItem}
          />
        )}

        <ShowcaseGrid
          items={catalog}
          featuredId={featuredItem?.id ?? null}
          filter={filter}
          onChangeFilter={setFilter}
          onOpenDetail={setDetailItem}
          onOpenPlayer={setPlayerItem}
        />

        <AboutBand profile={profile} gameCount={games.length} projectCount={projects.length} />

        <CsdlStudyBox />
      </main>

      <ContactAndFooter profile={profile} />

      <WorkDetailDialog
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onLaunchPlayable={(item) => {
          setDetailItem(null);
          setPlayerItem(item);
        }}
      />

      <GamePlayerDialog item={playerItem} onClose={() => setPlayerItem(null)} />
    </div>
  );
}

export default App;
