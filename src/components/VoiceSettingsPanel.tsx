import { RotateCcw, Volume2, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ExplanationStyle, VoiceCapabilityInfo, VoiceSettings } from '../types/voice';

interface VoiceSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  capability: VoiceCapabilityInfo;
  selectedResolvedVoice: SpeechSynthesisVoice | null;
  onUpdateSettings: (patch: Partial<VoiceSettings>) => void;
  onResetSettings: () => void;
  onTestVoice: () => void;
}

export function VoiceSettingsPanel({
  isOpen,
  onClose,
  settings,
  capability,
  selectedResolvedVoice,
  onUpdateSettings,
  onResetSettings,
  onTestVoice,
}: VoiceSettingsPanelProps) {
  if (!isOpen) return null;

  const filteredVoices = capability.voices.filter((v) => {
    if (!settings.language || settings.language === 'all') return true;
    return v.lang.toLowerCase().startsWith(settings.language.toLowerCase());
  });

  const activeVoiceList = filteredVoices.length > 0 ? filteredVoices : capability.voices;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-settings-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 id="voice-settings-title" className="font-display text-lg font-bold text-slate-900">
              Offline Voice Tutor Settings
            </h2>
            <p className="text-xs text-slate-500">
              Uses browser SpeechSynthesis API with locally installed speech engines · Saved offline
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice settings"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Honest Offline Capability Banner */}
          <div
            className={`rounded-lg border p-4 text-xs space-y-1.5 ${
              !capability.supported || capability.totalVoices === 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : capability.localVoiceCount > 0
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {!capability.supported || capability.totalVoices === 0 ? (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    {!capability.supported
                      ? 'Web Speech API Not Supported in This Browser'
                      : 'No Speech Voices Reported by Browser Yet'}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    Speech Engine Detected · {capability.localVoiceCount} Local Offline-Ready /{' '}
                    {capability.totalVoices} Total Voice(s)
                  </span>
                </>
              )}
            </div>
            <p className="leading-relaxed">
              Offline voice playback depends on your device&apos;s built-in speech engine and downloaded
              offline voice data (never an online cloud API). Selecting a voice marked{' '}
              <span className="font-semibold">[Local Offline]</span> works reliably without internet
              access. On Android, install offline English voice data under{' '}
              <span className="font-medium">Settings -&gt; Speech Services by Google</span>.
            </p>
            {selectedResolvedVoice && (
              <p className="font-mono-tabular text-[11px] text-slate-700 pt-0.5">
                Active Voice: {selectedResolvedVoice.name} ({selectedResolvedVoice.lang}) ·{' '}
                {selectedResolvedVoice.localService ? 'Local Service' : 'OS / Network Engine'}
              </p>
            )}
          </div>

          {/* Language & Voice Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="voice-lang-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Language Filter
              </label>
              <select
                id="voice-lang-select"
                value={settings.language}
                onChange={(e) => onUpdateSettings({ language: e.target.value, voiceURI: '' })}
                disabled={!capability.supported}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 disabled:opacity-50"
              >
                <option value="en">English (All English Voices — {capability.englishVoiceCount})</option>
                <option value="all">All Available Languages ({capability.totalVoices})</option>
                {capability.availableLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voice-picker-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Installed Speech Voice
              </label>
              <select
                id="voice-picker-select"
                value={settings.voiceURI}
                onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
                disabled={!capability.supported || activeVoiceList.length === 0}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 disabled:opacity-50"
              >
                <option value="">Auto-Select Best Local / English Voice</option>
                {activeVoiceList.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang}) {v.localService ? '[Local Offline]' : '[OS/Network]'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Speech Speed, Pitch, Volume Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="voice-rate-slider" className="font-semibold text-slate-700">
                  Speed (Rate)
                </label>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {settings.rate.toFixed(2)}×
                </span>
              </div>
              <input
                id="voice-rate-slider"
                type="range"
                min={0.6}
                max={1.8}
                step={0.05}
                value={settings.rate}
                onChange={(e) => onUpdateSettings({ rate: Number(e.target.value) })}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono-tabular">
                <span>0.60× Slow</span>
                <span>1.00×</span>
                <span>1.80× Fast</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="voice-pitch-slider" className="font-semibold text-slate-700">
                  Pitch
                </label>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {settings.pitch.toFixed(2)}
                </span>
              </div>
              <input
                id="voice-pitch-slider"
                type="range"
                min={0.6}
                max={1.5}
                step={0.05}
                value={settings.pitch}
                onChange={(e) => onUpdateSettings({ pitch: Number(e.target.value) })}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono-tabular">
                <span>0.60 Deep</span>
                <span>1.00</span>
                <span>1.50 High</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="voice-volume-slider" className="font-semibold text-slate-700">
                  Volume
                </label>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {Math.round(settings.volume * 100)}%
                </span>
              </div>
              <input
                id="voice-volume-slider"
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={settings.volume}
                onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono-tabular">
                <span>10%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Preferred Explanation Style */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <span className="block text-xs font-semibold text-slate-700">
              Preferred Explanation Style
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'exam_tutor',
                    title: 'Exam Tutor',
                    desc: 'Step-by-step coaching, mistake check & quick recap',
                  },
                  {
                    id: 'detailed',
                    title: 'Detailed',
                    desc: 'Full question + all four options + concept takeaway',
                  },
                  {
                    id: 'concise',
                    title: 'Concise',
                    desc: 'Fast direct answer + core reason for rapid revision',
                  },
                ] as { id: ExplanationStyle; title: string; desc: string }[]
              ).map((opt) => {
                const active = settings.explanationStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ explanationStyle: opt.id })}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smart Automation Toggles */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <span className="block text-xs font-semibold text-slate-700">
              Smart Playback Preferences
            </span>

            <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Auto-read explanation when opening a question
                </p>
                <p className="text-[11px] text-slate-500">
                  Automatically starts voice explanation when stepping between questions in Focused
                  Tutor View.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoReadOnOpen}
                onChange={(e) => onUpdateSettings({ autoReadOnOpen: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-blue-700 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Explain all options automatically
                </p>
                <p className="text-[11px] text-slate-500">
                  When enabled, auto-read and &ldquo;Explain Answer&rdquo; automatically expand into
                  the full 9-section Option A–D walkthrough.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoExplainAllOptions}
                onChange={(e) => onUpdateSettings({ autoExplainAllOptions: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-blue-700 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Auto-play next question after finishing
                </p>
                <p className="text-[11px] text-slate-500">
                  Off by default. When enabled, automatically advances and plays the next question
                  in Focused Tutor View once the current explanation finishes.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoPlayNextQuestion}
                onChange={(e) => onUpdateSettings({ autoPlayNextQuestion: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-blue-700 cursor-pointer"
              />
            </label>
          </div>

          {/* Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTestVoice}
                disabled={!capability.supported}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Test Voice
              </button>
              <button
                type="button"
                onClick={onResetSettings}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Default
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
