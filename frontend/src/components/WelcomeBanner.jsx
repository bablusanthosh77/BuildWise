import { AiSparkIcon, BuildWiseLogo, NewProjectIcon } from './Icons';

export default function WelcomeBanner({ onNavigate }) {
  return (
    <section className="blueprint-grid relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061326] via-[#0b1e3b] to-[#1a3b6e] p-6 text-white shadow-lg sm:p-8">
      <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-amber-400/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-2xl" />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-xs">
            <BuildWiseLogo className="h-8 w-8" light />
            <div className="leading-tight">
              <span className="text-base font-bold tracking-tight text-white">
                Build<span className="text-amber-400">Wise</span>
              </span>
              <span className="ml-2 hidden rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 uppercase sm:inline-block">
                v1.0 Studio
              </span>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            BuildWise – Generative AI-Powered Construction Planning Platform
          </h2>

          <p className="text-sm leading-relaxed text-sky-100/85 sm:text-base">
            Plan commercial towers, residential developments, and infrastructure builds with unified
            cost estimation, workforce &amp; equipment allocation, and milestone scheduling in one
            streamlined workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('new-project')}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#0b1e3b] shadow-sm transition hover:bg-amber-300"
          >
            <NewProjectIcon className="h-4.5 w-4.5" />
            <span>Launch Project</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-assistant')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <AiSparkIcon className="h-4.5 w-4.5 text-amber-300" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>
    </section>
  );
}
