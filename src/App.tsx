import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ConservatoryCanvas } from './components/ConservatoryCanvas';
import { GameHud } from './components/GameHud';
import {
  PauseModal,
  SeasonCompleteModal,
  TitleOverlay,
} from './components/GameOverlays';
import { cozyAudio } from './game/audio';
import { ParticlePool } from './game/renderer';
import {
  applyToolToSlot,
  createInitialGameState,
  cycleWeatherMood,
  petConservatoryCat,
  sipConservatoryTea,
  stepConservatorySimulation,
} from './game/simulation';
import type {
  ActionFeedback,
  GameSnapshot,
  PlantSpeciesId,
  ToolId,
} from './game/types';

const STORAGE_BEST_KEY = 'verdant_glass_best_score_v1';

function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_BEST_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(STORAGE_BEST_KEY, String(Math.round(score)));
  } catch {
    // ignore storage quota errors
  }
}

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const initialBest = loadBestScore();
  const initialPhase = shouldAutostart() ? 'playing' : 'title';

  const gameStateRef = useRef<GameSnapshot>(
    createInitialGameState(initialBest, initialPhase)
  );
  const particlePoolRef = useRef<ParticlePool>(new ParticlePool(180));
  const lastHudSyncRef = useRef<number>(0);

  const [uiSnapshot, setUiSnapshot] = useState<GameSnapshot>(
    () => gameStateRef.current
  );
  const [isMuted, setIsMuted] = useState(false);

  const syncStateToUi = useCallback((next: GameSnapshot, force = true) => {
    gameStateRef.current = next;
    if (next.bestScore > 0) {
      saveBestScore(next.bestScore);
    }
    if (force) {
      setUiSnapshot(next);
    }
  }, []);

  // Mirror phase cleanly to document.body.dataset.state
  useLayoutEffect(() => {
    document.body.dataset.state = uiSnapshot.phase;
    cozyAudio.setPaused(uiSnapshot.phase === 'paused');
    cozyAudio.setWeather(uiSnapshot.weather);
  }, [uiSnapshot.phase, uiSnapshot.weather]);

  const startGame = useCallback(() => {
    cozyAudio.unlock();
    const currentBest = Math.max(gameStateRef.current.bestScore, loadBestScore());
    const fresh = createInitialGameState(currentBest, 'playing');
    fresh.weather = gameStateRef.current.weather;
    document.body.dataset.state = 'playing';
    syncStateToUi(fresh, true);
  }, [syncStateToUi]);

  const pauseGame = useCallback(() => {
    if (gameStateRef.current.phase !== 'playing') return;
    const next: GameSnapshot = { ...gameStateRef.current, phase: 'paused' };
    document.body.dataset.state = 'paused';
    syncStateToUi(next, true);
  }, [syncStateToUi]);

  const resumeGame = useCallback(() => {
    if (gameStateRef.current.phase !== 'paused') return;
    cozyAudio.unlock();
    const next: GameSnapshot = { ...gameStateRef.current, phase: 'playing' };
    document.body.dataset.state = 'playing';
    syncStateToUi(next, true);
  }, [syncStateToUi]);

  const returnToTitle = useCallback(() => {
    const currentBest = Math.max(gameStateRef.current.bestScore, loadBestScore());
    const fresh = createInitialGameState(currentBest, 'title');
    document.body.dataset.state = 'title';
    syncStateToUi(fresh, true);
  }, [syncStateToUi]);

  const continueEndless = useCallback(() => {
    cozyAudio.unlock();
    const next: GameSnapshot = {
      ...gameStateRef.current,
      phase: 'playing',
      endlessMode: true,
      statusMessage: 'Endless conservatory mode — tend at your own pace.',
    };
    document.body.dataset.state = 'playing';
    syncStateToUi(next, true);
  }, [syncStateToUi]);

  const selectTool = useCallback(
    (tool: ToolId) => {
      cozyAudio.unlock();
      const next: GameSnapshot = {
        ...gameStateRef.current,
        selectedTool: tool,
        movingFromSlot: tool === 'move' ? gameStateRef.current.movingFromSlot : null,
      };
      syncStateToUi(next, true);
    },
    [syncStateToUi]
  );

  const selectSeed = useCallback(
    (seed: PlantSpeciesId) => {
      cozyAudio.unlock();
      const next: GameSnapshot = {
        ...gameStateRef.current,
        selectedTool: 'plant',
        selectedSeed: seed,
      };
      syncStateToUi(next, true);
    },
    [syncStateToUi]
  );

  const cycleWeather = useCallback(() => {
    cozyAudio.unlock();
    const nextWeather = cycleWeatherMood(gameStateRef.current.weather);
    cozyAudio.setWeather(nextWeather);
    const next: GameSnapshot = {
      ...gameStateRef.current,
      weather: nextWeather,
    };
    syncStateToUi(next, true);
  }, [syncStateToUi]);

  const toggleMute = useCallback(() => {
    cozyAudio.unlock();
    const nextMuted = !cozyAudio.isMuted();
    cozyAudio.setMuted(nextMuted);
    setIsMuted(nextMuted);
  }, []);

  const handleStepSimulation = useCallback(
    (dt: number) => {
      const prev = gameStateRef.current;
      const { nextState, tickResult } = stepConservatorySimulation(prev, dt);
      gameStateRef.current = nextState;

      if (tickResult.newlyBloomedSlots.length > 0) {
        cozyAudio.playBloomReady();
      }

      const now = performance.now();
      if (tickResult.stateChanged || now - lastHudSyncRef.current > 2000) {
        lastHudSyncRef.current = now;
        setUiSnapshot(nextState);
      }
    },
    []
  );

  const handleSlotClick = useCallback(
    (slotIndex: number): ActionFeedback => {
      cozyAudio.unlock();
      const { nextState, feedback } = applyToolToSlot(
        gameStateRef.current,
        slotIndex
      );

      if (feedback.kind === 'plant') cozyAudio.playPlant();
      else if (feedback.kind === 'water') cozyAudio.playWater();
      else if (feedback.kind === 'move_pick') cozyAudio.playMovePick();
      else if (feedback.kind === 'move_swap') cozyAudio.playMovePlace();
      else if (feedback.kind === 'harvest') cozyAudio.playHarvest();
      else if (feedback.kind === 'order_complete') cozyAudio.playOrderComplete();
      else if (feedback.kind === 'season_complete') cozyAudio.playSeasonComplete();

      if (nextState.phase !== gameStateRef.current.phase) {
        document.body.dataset.state = nextState.phase;
      }

      syncStateToUi(nextState, true);
      return feedback;
    },
    [syncStateToUi]
  );

  const handleCatClick = useCallback((): ActionFeedback => {
    cozyAudio.unlock();
    const { nextState, feedback } = petConservatoryCat(gameStateRef.current);
    cozyAudio.playPurr();
    syncStateToUi(nextState, true);
    return feedback;
  }, [syncStateToUi]);

  const handleTeaClick = useCallback((): ActionFeedback => {
    cozyAudio.unlock();
    const { nextState, feedback } = sipConservatoryTea(gameStateRef.current);
    cozyAudio.playTeaSip();
    syncStateToUi(nextState, true);
    return feedback;
  }, [syncStateToUi]);

  // Global keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const phase = gameStateRef.current.phase;
      const key = e.key.toLowerCase();

      if (phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (key === 'm') {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (e.key === 'Escape' || key === 'p') {
        e.preventDefault();
        if (phase === 'playing') pauseGame();
        else if (phase === 'paused') resumeGame();
        return;
      }

      if (phase !== 'playing') return;

      if (key === '1') selectTool('plant');
      else if (key === '2') selectTool('water');
      else if (key === '3') selectTool('move');
      else if (key === '4') selectTool('harvest');
      else if (key === 'w') cycleWeather();
      else if (key === 'r') startGame();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    cycleWeather,
    pauseGame,
    resumeGame,
    selectTool,
    startGame,
    toggleMute,
  ]);

  // Dispose audio on unmount
  useEffect(() => {
    return () => {
      cozyAudio.dispose();
    };
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden">
      <ConservatoryCanvas
        gameStateRef={gameStateRef}
        particlePoolRef={particlePoolRef}
        onStepSimulation={handleStepSimulation}
        onSlotClick={handleSlotClick}
        onCatClick={handleCatClick}
        onTeaClick={handleTeaClick}
        uiSnapshot={uiSnapshot}
      />

      {uiSnapshot.phase === 'title' && (
        <TitleOverlay bestScore={uiSnapshot.bestScore} onStart={startGame} />
      )}

      {uiSnapshot.phase === 'playing' && (
        <GameHud
          snapshot={uiSnapshot}
          isMuted={isMuted}
          onSelectTool={selectTool}
          onSelectSeed={selectSeed}
          onCycleWeather={cycleWeather}
          onToggleMute={toggleMute}
          onPause={pauseGame}
          onRestart={startGame}
        />
      )}

      {uiSnapshot.phase === 'paused' && (
        <PauseModal
          snapshot={uiSnapshot}
          onResume={resumeGame}
          onRestart={startGame}
          onReturnTitle={returnToTitle}
        />
      )}

      {uiSnapshot.phase === 'gameover' && (
        <SeasonCompleteModal
          snapshot={uiSnapshot}
          onContinueEndless={continueEndless}
          onNewSeason={startGame}
        />
      )}
    </main>
  );
}
