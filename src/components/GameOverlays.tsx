import type { GameSnapshot } from '../game/types';
import { ConservatoryEmblem } from './BotanicalIcons';

interface TitleOverlayProps {
  bestScore: number;
  onStart: () => void;
}

export function TitleOverlay({ bestScore, onStart }: TitleOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-10 pointer-events-none">
      {/* Upper-Left Calm Negative-Space Lockup (keeps sill pots & cat unobstructed) */}
      <div className="mt-2 sm:mt-4 max-w-md pointer-events-auto">
        <div
          className="p-6 sm:p-7 rounded-xl border border-[#EFECE4]/12 shadow-2xl"
          style={{ backgroundColor: 'rgba(18, 30, 26, 0.88)' }}
        >
          <div className="flex items-center gap-3.5 mb-3">
            <ConservatoryEmblem className="w-10 h-10 shrink-0" />
            <h1
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#EFECE4] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Verdant Glass
            </h1>
          </div>

          <p className="mt-3 text-sm sm:text-base text-[#C4D1CB] leading-relaxed">
            Tend sunlit sills, water rain-kissed pots, and gather seasonal blooms
            for your neighbors.
          </p>

          <div className="mt-6 flex items-center gap-5">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#E5A94C] hover:bg-[#EEB862] text-[#14211D] font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Enter Conservatory
            </button>

            {bestScore > 0 && (
              <div className="text-xs text-[#A7B8B0] tabular-nums whitespace-nowrap">
                Best Warmth · <span className="text-[#EFECE4] font-semibold">{bestScore}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Flat Control Hint */}
      <div className="text-center text-xs text-[#C4D1CB]/90 tracking-wide">
        1–4 Select Tool · Click Pot to Tend · Space or Enter to Start · M Mute · P Pause
      </div>
    </div>
  );
}

interface PauseModalProps {
  snapshot: GameSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  snapshot,
  onResume,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(11, 19, 16, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div
        className="w-full max-w-sm rounded-xl border border-[#EFECE4]/14 p-6 shadow-2xl"
        style={{ backgroundColor: '#162420' }}
      >
        <h2 id="pause-title" className="font-display text-2xl font-semibold text-[#EFECE4]">
          Conservatory Paused
        </h2>
        <p className="mt-1 text-sm text-[#A7B8B0]">
          The rain waits quietly outside the glass.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 py-3 border-y border-[#EFECE4]/10 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">Warmth</div>
            <div className="text-lg font-semibold text-[#EFECE4] tabular-nums">
              {Math.round(snapshot.score)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">Orders</div>
            <div className="text-lg font-semibold text-[#E5A94C] tabular-nums">
              {snapshot.ordersCompleted}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">Blooms</div>
            <div className="text-lg font-semibold text-[#7FB685] tabular-nums">
              {snapshot.bloomsHarvested}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onResume();
            }}
            className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#E5A94C] hover:bg-[#EEB862] text-[#14211D] font-semibold text-sm transition-colors cursor-pointer"
          >
            Resume Tending
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#21332D] hover:bg-[#2A4039] text-[#EFECE4] font-medium text-sm border border-[#EFECE4]/12 transition-colors cursor-pointer"
          >
            Restart Season
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnTitle();
            }}
            className="min-h-[40px] w-full px-4 py-2 rounded-lg text-[#A7B8B0] hover:text-[#EFECE4] text-sm transition-colors cursor-pointer"
          >
            Return to Title
          </button>
        </div>
      </div>
    </div>
  );
}

interface SeasonCompleteModalProps {
  snapshot: GameSnapshot;
  onContinueEndless: () => void;
  onNewSeason: () => void;
}

export function SeasonCompleteModal({
  snapshot,
  onContinueEndless,
  onNewSeason,
}: SeasonCompleteModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(11, 19, 16, 0.76)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="season-complete-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#EFECE4]/16 p-7 shadow-2xl"
        style={{ backgroundColor: '#162420' }}
      >
        <div className="flex items-center gap-3">
          <ConservatoryEmblem className="w-10 h-10 shrink-0" />
          <div>
            <h2
              id="season-complete-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#EFECE4]"
            >
              Season Complete
            </h2>
            <p className="text-sm text-[#A7B8B0]">
              Every village lantern shines with your conservatory blooms.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 py-4 border-y border-[#EFECE4]/12 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">
              Warmth
            </div>
            <div className="text-2xl font-semibold text-[#EFECE4] tabular-nums">
              {Math.round(snapshot.score)}
            </div>
            <div className="text-[11px] text-[#A7B8B0] tabular-nums">
              Best {Math.round(snapshot.bestScore)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">
              Orders
            </div>
            <div className="text-2xl font-semibold text-[#E5A94C] tabular-nums">
              {snapshot.ordersCompleted}/{snapshot.seasonTargetOrders}
            </div>
            <div className="text-[11px] text-[#A7B8B0]">Delivered</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#A7B8B0]">
              Harvested
            </div>
            <div className="text-2xl font-semibold text-[#7FB685] tabular-nums">
              {snapshot.bloomsHarvested}
            </div>
            <div className="text-[11px] text-[#A7B8B0]">Blooms</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onNewSeason();
            }}
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-lg bg-[#E5A94C] hover:bg-[#EEB862] text-[#14211D] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            New Season
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onContinueEndless();
            }}
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-lg bg-[#21332D] hover:bg-[#2A4039] text-[#EFECE4] font-medium text-sm border border-[#EFECE4]/12 transition-colors cursor-pointer whitespace-nowrap"
          >
            Continue Endless
          </button>
        </div>
      </div>
    </div>
  );
}
