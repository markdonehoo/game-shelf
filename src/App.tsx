import { useEffect, useMemo, useState } from 'react';
import { TopBar } from './components/TopBar';
import { HomeShelf } from './components/HomeShelf';
import { BuyMeACoffeeFooter } from './components/BuyMeACoffeeFooter';
import { GAME_REGISTRY, getGameById } from './games/gameRegistry';
import {
  loadAppSettings,
  loadShelfPreferences,
  readStorage,
  recordRecentlyPlayedGame,
  saveAppSettings,
  saveShelfPreferences,
  writeStorage,
  type AppSettings,
  type ShelfPreferences,
} from './lib/storage';

const ACTIVE_GAME_KEY = 'active-game-id';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [shelfPrefs, setShelfPrefs] = useState<ShelfPreferences>(() =>
    loadShelfPreferences()
  );
  const [activeGameId, setActiveGameId] = useState<string | null>(() => {
    const saved = readStorage<string | null>(ACTIVE_GAME_KEY, null);
    if (!saved) return null;
    const found = getGameById(saved);
    return found && found.status === 'playable' && found.Component ? saved : null;
  });

  // Apply Large Text attribute to root <html> for clean proportional scaling
  useEffect(() => {
    const root = document.documentElement;
    if (settings.largeText) {
      root.setAttribute('data-large-text', 'true');
    } else {
      root.removeAttribute('data-large-text');
    }
    saveAppSettings(settings);
  }, [settings]);

  // Persist which game is currently open so returning mid-flight lands right back in your game
  useEffect(() => {
    writeStorage(ACTIVE_GAME_KEY, activeGameId);
  }, [activeGameId]);

  const activeGame = useMemo(
    () => (activeGameId ? getGameById(activeGameId) ?? null : null),
    [activeGameId]
  );

  const handleToggleLargeText = () => {
    setSettings((prev) => ({
      ...prev,
      largeText: !prev.largeText,
    }));
  };

  const handleSelectGame = (gameId: string) => {
    const found = getGameById(gameId);
    if (found && found.status === 'playable' && found.Component) {
      setShelfPrefs((prev) => recordRecentlyPlayedGame(prev, gameId));
      setActiveGameId(gameId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleFavoriteGame = (gameId: string) => {
    setShelfPrefs((prev) => {
      const exists = prev.favoriteGameIds.includes(gameId);
      const nextFavs = exists
        ? prev.favoriteGameIds.filter((id) => id !== gameId)
        : [gameId, ...prev.favoriteGameIds];
      const next: ShelfPreferences = {
        ...prev,
        favoriteGameIds: nextFavs,
      };
      saveShelfPreferences(next);
      return next;
    });
  };

  const handleToggleQuickShelfCollapsed = () => {
    setShelfPrefs((prev) => {
      const next: ShelfPreferences = {
        ...prev,
        quickShelfCollapsed: !prev.quickShelfCollapsed,
      };
      saveShelfPreferences(next);
      return next;
    });
  };

  const handleBackToShelf = () => {
    setActiveGameId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ActiveGameComponent = activeGame?.Component;

  return (
    <div className="flex min-h-full flex-col">
      <TopBar
        activeGameTitle={activeGame?.title}
        onBackToShelf={activeGame ? handleBackToShelf : undefined}
        largeText={settings.largeText}
        onToggleLargeText={handleToggleLargeText}
      />

      {activeGame && ActiveGameComponent ? (
        <ActiveGameComponent onBackToShelf={handleBackToShelf} />
      ) : (
        <HomeShelf
          games={[...GAME_REGISTRY]}
          onSelectGame={handleSelectGame}
          favoriteGameIds={shelfPrefs.favoriteGameIds}
          recentGameIds={shelfPrefs.recentGameIds}
          quickShelfCollapsed={shelfPrefs.quickShelfCollapsed}
          onToggleFavoriteGame={handleToggleFavoriteGame}
          onToggleQuickShelfCollapsed={handleToggleQuickShelfCollapsed}
        />
      )}

      <BuyMeACoffeeFooter />
    </div>
  );
}

export default App;
