import { AlertCircle, Check } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { FrameCount } from '../../types/project';

export type GuidedStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type GuidedStepStatus = 'completed' | 'active' | 'upcoming' | 'error';

export interface GuidedStepDef {
  step: GuidedStepNumber;
  label: string;
  shortLabel: string;
}

export const GUIDED_STEPS: GuidedStepDef[] = [
  { step: 1, label: 'Choose Grid', shortLabel: 'Grid' },
  { step: 2, label: 'Frame Design', shortLabel: 'Frame' },
  { step: 3, label: 'Capture', shortLabel: 'Camera' },
  { step: 4, label: 'Review', shortLabel: 'Review' },
  { step: 5, label: 'Studio Editor', shortLabel: 'Editor' },
  { step: 6, label: 'Final Preview', shortLabel: 'Preview' },
  { step: 7, label: 'Export', shortLabel: 'Export' },
];

interface GuidedStepperProps {
  currentStep: GuidedStepNumber;
  projectId?: string;
  frameCount?: FrameCount;
  errorSteps?: GuidedStepNumber[];
  maxReachableStep?: GuidedStepNumber;
  variant?: 'light' | 'dark';
  compact?: boolean;
  onBeforeNavigate?: () => void;
}

export function GuidedStepper({
  currentStep,
  projectId,
  frameCount = 4,
  errorSteps = [],
  maxReachableStep,
  variant = 'light',
  compact = false,
  onBeforeNavigate,
}: GuidedStepperProps) {
  const { navigate } = useAppStore();
  const isDark = variant === 'dark';

  const effectiveMax = maxReachableStep ?? (projectId ? 7 : currentStep);

  const getStatus = (step: GuidedStepNumber): GuidedStepStatus => {
    if (errorSteps.includes(step)) return 'error';
    if (step === currentStep) return 'active';
    if (step < currentStep) return 'completed';
    return 'upcoming';
  };

  const canNavigateTo = (step: GuidedStepNumber) => {
    if (step === currentStep) return false;
    if (step === 1) return true;
    if (step === 2) return true;
    if (!projectId) return false;
    return step <= Math.max(currentStep, effectiveMax);
  };

  const handleStepClick = (step: GuidedStepNumber) => {
    if (!canNavigateTo(step)) return;
    onBeforeNavigate?.();
    if (step === 1) {
      navigate({ name: 'choose-grid', projectId });
    } else if (step === 2) {
      navigate({ name: 'choose-frame', frameCount, projectId });
    } else if (step === 3 && projectId) {
      if (currentStep >= 4) {
        useProjectStore.getState().clearAllPhotos();
      }
      navigate({ name: 'capture', projectId });
    } else if (step === 4 && projectId) {
      navigate({ name: 'review', projectId });
    } else if (step === 5 && projectId) {
      navigate({ name: 'editor', projectId });
    } else if (step === 6 && projectId) {
      navigate({ name: 'preview', projectId });
    } else if (step === 7 && projectId) {
      navigate({ name: 'export', projectId });
    }
  };

  const currentDef = GUIDED_STEPS[currentStep - 1];
  const progressPct = Math.round((currentStep / GUIDED_STEPS.length) * 100);

  return (
    <nav
      aria-label="Photobooth creation progress"
      className={`w-full ${
        isDark
          ? 'bg-[#16171F]/95 border-b border-white/8 text-white'
          : 'bg-white/92 border-b border-[#292A35]/8 text-[#292A35]'
      }`}
    >
      <div className={`${compact ? 'px-3 sm:px-5 py-2' : 'max-w-7xl mx-auto px-4 sm:px-8 py-2.5'}`}>
        {/* Desktop Stepper Row */}
        <ol className="hidden lg:flex items-center justify-between gap-2">
          {GUIDED_STEPS.map((item, idx) => {
            const status = getStatus(item.step);
            const clickable = canNavigateTo(item.step);

            const circleClass =
              status === 'error'
                ? 'bg-[#D63B5C] text-white'
                : status === 'active'
                  ? 'bg-[#FF6B8A] text-white shadow-xs'
                  : status === 'completed'
                    ? isDark
                      ? 'bg-[#8CD8B5]/20 text-[#8CD8B5]'
                      : 'bg-[#8CD8B5]/28 text-[#207751]'
                    : isDark
                      ? 'bg-white/8 text-white/45'
                      : 'bg-[#292A35]/6 text-[#5F6274]';

            const labelClass =
              status === 'error'
                ? 'text-[#FF6B8A] font-bold'
                : status === 'active'
                  ? isDark
                    ? 'text-white font-bold'
                    : 'text-[#292A35] font-bold'
                  : status === 'completed'
                    ? isDark
                      ? 'text-white/80 font-semibold group-hover:text-white'
                      : 'text-[#292A35]/80 font-semibold group-hover:text-[#D63B5C]'
                    : isDark
                      ? 'text-white/40 font-medium'
                      : 'text-[#5F6274]/70 font-medium';

            return (
              <li key={item.step} className="flex items-center flex-1 last:flex-none min-w-0">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => handleStepClick(item.step)}
                  aria-current={status === 'active' ? 'step' : undefined}
                  className={`group inline-flex items-center gap-2 py-1 px-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    clickable ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0 transition-colors ${circleClass}`}
                  >
                    {status === 'error' ? (
                      <AlertCircle className="w-3.5 h-3.5" />
                    ) : status === 'completed' ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                    ) : (
                      item.step
                    )}
                  </span>
                  <span className={`text-xs transition-colors ${labelClass}`}>
                    {compact ? item.shortLabel : item.label}
                  </span>
                </button>

                {idx < GUIDED_STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`h-px flex-1 mx-2 transition-colors ${
                      item.step < currentStep
                        ? isDark
                          ? 'bg-[#8CD8B5]/40'
                          : 'bg-[#8CD8B5]'
                        : isDark
                          ? 'bg-white/10'
                          : 'bg-[#292A35]/10'
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* Tablet & Mobile Compact Progress Bar */}
        <div className="lg:hidden flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-[#FF6B8A] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0">
              {currentStep}
            </span>
            <span
              className={`text-xs font-bold truncate ${
                isDark ? 'text-white' : 'text-[#292A35]'
              }`}
            >
              {currentDef.label}
            </span>
            <span
              className={`text-[11px] tabular-nums whitespace-nowrap shrink-0 ${
                isDark ? 'text-white/50' : 'text-[#5F6274]'
              }`}
            >
              · Step {currentStep} of 7
            </span>
          </div>

          <div
            className={`w-24 sm:w-36 h-1.5 rounded-full overflow-hidden shrink-0 ${
              isDark ? 'bg-white/12' : 'bg-[#292A35]/10'
            }`}
          >
            <div
              className="h-full bg-[#FF6B8A] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
