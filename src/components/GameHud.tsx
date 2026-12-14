import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  PLANT_SPECIES,
  SPECIES_ORDER,
  getActiveOrder,
} from '../game/simulation';
import type {
  GameSnapshot,
  PlantSpeciesId,
  ToolId,
  WeatherMood,
} from '../game/types';
import { SpeciesGlyph, ToolGlyph, WeatherGlyph } from './BotanicalIcons';

interface GameHudProps {
  snapshot: GameSnapshot;
  isMuted: boolean;
  onSelectTool: (tool: ToolId) => void;
  onSelectSeed: (seed: PlantSpeciesId) => void;
  onCycleWeather: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
}

const TOOL_ITEMS: { id: ToolId; keyHint: string; label: string }[] = [
  { id: 'plant', keyHint: '1', label: 'Plant' },
  { id: 'water', keyHint: '2', label: 'Water' },
  { id: 'move', keyHint: '3', label: 'Move' },
  { id: 'harvest', keyHint: '4', label: 'Harvest' },
];

const WEATHER_LABELS: Record<WeatherMood, string> = {
  rain: 'Rain',
  golden: 'Golden Hour',
  mist: 'Morning Mist',
  starlight: 'Starlight',
};

export function GameHud({
  snapshot,
  isMuted,
  onSelectTool,
  onSelectSeed,
  onCycleWeather,
  onToggleMute,
  onPause,
  onRestart,
}: GameHudProps) {
  const activeOrder = getActiveOrder(snapshot);
  const readyBloomsCount = snapshot.pots.filter(
    (p) => p.plant && p.plant.progress >= 1
  ).length;

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Row */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
        {/* Top Row on Mobile: Stats + Utilities; on Desktop: Stats + Order on Left */}
        <div className="flex items-start justify-between sm:justify-start gap-2 sm:gap-2.5">
          <div
            className="pointer-events-auto flex items-center gap-3.5 sm:gap-5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-[#EFECE4]/12 shadow-lg"
            style={{ backgroundColor: 'rgba(20, 33, 29, 0.92)' }}
          >
            <div>
              <div className="text-[10px] tracking-wider uppercase text-[#A7B8B0] font-semibold">
                Warmth
              </div>
              <div
                data-testid="hud-score"
                className="text-lg sm:text-2xl font-semibold text-[#EFECE4] tabular-nums leading-tight"
              >
                {Math.round(snapshot.score)}
              </div>
            </div>

            <div className="h-6 sm:h-7 w-px bg-[#EFECE4]/12" aria-hidden="true" />

            <div>
              <div className="text-[10px] tracking-wider uppercase text-[#A7B8B0] font-semibold">
                Orders
              </div>
              <div
                data-testid="hud-orders"
                className="text-lg sm:text-2xl font-semibold text-[#E5A94C] tabular-nums leading-tight"
              >
                {snapshot.endlessMode
                  ? snapshot.ordersCompleted
                  : `${snapshot.ordersCompleted}/${snapshot.seasonTargetOrders}`}
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-[#EFECE4]/12" aria-hidden="true" />

            <div className="hidden sm:block">
              <div className="text-[10px] tracking-wider uppercase text-[#A7B8B0] font-semibold">
                Day
              </div>
              <div
                data-testid="hud-day"
                className="text-xl sm:text-2xl font-semibold text-[#EFECE4] tabular-nums leading-tight"
              >
                {snapshot.day}
              </div>
            </div>
          </div>

          {/* Desktop Active Neighbor Order Slip */}
          <div
            data-testid="active-order-card"
            className="hidden sm:flex pointer-events-auto px-3.5 py-2 rounded-lg border border-[#EFECE4]/12 shadow-lg flex-col justify-center"
            style={{ backgroundColor: 'rgba(20, 33, 29, 0.92)' }}
          >
            <div className="flex items-center gap-2 text-[11px] text-[#A7B8B0] whitespace-nowrap">
              <span className="font-medium text-[#EFECE4]">
                {activeOrder.neighborName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeOrder.title}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              {Object.entries(activeOrder.requirements).map(([key, needed]) => {
                const id = key as PlantSpeciesId;
                const spec = PLANT_SPECIES[id];
                const have = Math.min(snapshot.basket[id] ?? 0, needed ?? 0);
                const met = have >= (needed ?? 0);
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-1.5 text-xs tabular-nums whitespace-nowrap ${
                      met ? 'text-[#7FB685] font-semibold' : 'text-[#EFECE4]'
                    }`}
                  >
                    <SpeciesGlyph speciesId={id} className="w-4 h-4 shrink-0" />
                    <span>{spec.shortLabel}</span>
                    <span className="text-[#A7B8B0]">
                      {have}/{needed}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Utility Controls (right side of row 1) */}
          <div
            className="sm:hidden pointer-events-auto flex items-center gap-1 p-1 rounded-lg border border-[#EFECE4]/12 shadow-lg shrink-0"
            style={{ backgroundColor: 'rgba(20, 33, 29, 0.92)' }}
          >
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleWeather();
              }}
              aria-label={`Change atmosphere, currently ${WEATHER_LABELS[snapshot.weather]}`}
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
            >
              <WeatherGlyph weather={snapshot.weather} className="w-4 h-4 text-[#E5A94C]" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#A7B8B0]" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pause game"
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
            >
              <Pause className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="Restart season"
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Active Neighbor Order Slip (clean full-width compact row 2) */}
        <div
          className="sm:hidden pointer-events-auto px-3 py-1.5 rounded-lg border border-[#EFECE4]/12 shadow-lg flex items-center justify-between gap-2"
          style={{ backgroundColor: 'rgba(20, 33, 29, 0.92)' }}
        >
          <div className="text-[11px] text-[#A7B8B0] truncate">
            <span className="font-medium text-[#EFECE4]">
              {activeOrder.neighborName}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{activeOrder.title}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {Object.entries(activeOrder.requirements).map(([key, needed]) => {
              const id = key as PlantSpeciesId;
              const spec = PLANT_SPECIES[id];
              const have = Math.min(snapshot.basket[id] ?? 0, needed ?? 0);
              const met = have >= (needed ?? 0);
              return (
                <div
                  key={id}
                  className={`flex items-center gap-1 text-[11px] tabular-nums whitespace-nowrap ${
                    met ? 'text-[#7FB685] font-semibold' : 'text-[#EFECE4]'
                  }`}
                >
                  <SpeciesGlyph speciesId={id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{spec.shortLabel}</span>
                  <span className="text-[#A7B8B0]">
                    {have}/{needed}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Top-Right Utility Controls */}
        <div
          className="hidden sm:flex pointer-events-auto items-center gap-1.5 p-1.5 rounded-lg border border-[#EFECE4]/12 shadow-lg shrink-0"
          style={{ backgroundColor: 'rgba(20, 33, 29, 0.92)' }}
        >
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleWeather();
            }}
            aria-label={`Change atmosphere, currently ${WEATHER_LABELS[snapshot.weather]}`}
            title={`Atmosphere: ${WEATHER_LABELS[snapshot.weather]} [W]`}
            className="h-9 px-2.5 rounded-md flex items-center gap-1.5 text-xs font-medium text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <WeatherGlyph weather={snapshot.weather} className="w-4 h-4 text-[#E5A94C]" />
            <span className="hidden md:inline">{WEATHER_LABELS[snapshot.weather]}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            title={isMuted ? 'Unmute [M]' : 'Mute [M]'}
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#A7B8B0]" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            title="Pause [P]"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Restart season"
            title="Restart [R]"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#EFECE4] hover:bg-[#EFECE4]/10 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Unified Conservatory Tool & Seed Dock */}
      <div className="flex flex-col items-center gap-2">
        <div
          className="pointer-events-auto w-full max-w-4xl rounded-xl border border-[#EFECE4]/14 shadow-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex flex-col gap-2"
          style={{ backgroundColor: 'rgba(20, 33, 29, 0.94)' }}
        >
          {/* Seed Selector Strip when Plant tool is active */}
          {snapshot.selectedTool === 'plant' && (
            <div
              className="grid grid-cols-3 sm:flex sm:items-center sm:justify-between gap-1.5 pb-1.5 border-b border-[#EFECE4]/10"
              role="group"
              aria-label="Seed packets"
            >
              {SPECIES_ORDER.map((speciesId) => {
                const spec = PLANT_SPECIES[speciesId];
                const isSelected = snapshot.selectedSeed === speciesId;
                const lightShort =
                  spec.preferredLight === 'sun'
                    ? 'Sun'
                    : spec.preferredLight === 'shade'
                    ? 'Shade'
                    : 'Any';

                return (
                  <button
                    key={speciesId}
                    type="button"
                    data-testid={`seed-${speciesId}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectSeed(speciesId);
                    }}
                    className={`min-h-[38px] sm:min-h-[40px] px-2 sm:px-2.5 py-1.5 rounded-lg flex items-center justify-center sm:justify-start gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#2C423A] text-[#EFECE4] ring-1 ring-[#E5A94C]/80'
                        : 'text-[#C4D1CB] hover:bg-[#EFECE4]/8 hover:text-[#EFECE4]'
                    }`}
                  >
                    <SpeciesGlyph speciesId={speciesId} className="w-4 h-4 shrink-0" />
                    <span className="font-medium truncate">{spec.shortLabel}</span>
                    <span className="hidden sm:inline text-[11px] text-[#A7B8B0]">{lightShort}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary Tools Row + Status Readout */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="grid grid-cols-4 sm:flex items-center gap-1.5 w-full sm:w-auto"
              role="group"
              aria-label="Conservatory tools"
            >
              {TOOL_ITEMS.map((tool) => {
                const active = snapshot.selectedTool === tool.id;
                const showReadyDot = tool.id === 'harvest' && readyBloomsCount > 0;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    data-testid={`tool-${tool.id}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectTool(tool.id);
                    }}
                    className={`min-h-[40px] px-2 sm:px-3.5 py-2 rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#E5A94C] text-[#14211D] font-semibold'
                        : 'bg-[#1D2E28] text-[#EFECE4] hover:bg-[#273D35] border border-[#EFECE4]/10'
                    }`}
                  >
                    <ToolGlyph toolId={tool.id} className="w-4 h-4 shrink-0" />
                    <span>{tool.label}</span>
                    {showReadyDot && (
                      <span
                        className={`text-[11px] tabular-nums ${
                          active ? 'text-[#14211D]' : 'text-[#E5A94C]'
                        }`}
                      >
                        ({readyBloomsCount})
                      </span>
                    )}
                    <span
                      className={`hidden sm:inline text-[11px] tabular-nums ${
                        active ? 'text-[#14211D]/70' : 'text-[#A7B8B0]'
                      }`}
                    >
                      [{tool.keyHint}]
                    </span>
                  </button>
                );
              })}
            </div>

            <p
              data-testid="status-message"
              className="text-xs text-[#A7B8B0] truncate max-w-full sm:max-w-[280px] px-1"
            >
              {snapshot.statusMessage}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
