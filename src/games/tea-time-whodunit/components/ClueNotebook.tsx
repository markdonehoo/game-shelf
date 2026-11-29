import { useState } from 'react';
import {
  BookOpen,
  Check,
  FileText,
  Search,
  Sparkles,
} from 'lucide-react';
import type { WhodunitCase } from '../types';

interface ClueNotebookProps {
  mystery: WhodunitCase;
  checkedClues: number[];
  onToggleClue: (index: number) => void;
}

export function ClueNotebook({
  mystery,
  checkedClues,
  onToggleClue,
}: ClueNotebookProps) {
  const [activeTab, setActiveTab] = useState<'clues' | 'dossier'>('clues');
  const checkedSet = new Set(checkedClues);

  return (
    <section className="shelf-card overflow-hidden rounded-3xl">
      {/* Notebook Tabs */}
      <div className="flex items-center justify-between border-b border-oak bg-card-warm/80 px-4 py-2.5 sm:px-5">
        <div className="inline-flex rounded-2xl border border-oak bg-linen p-1">
          <button
            type="button"
            onClick={() => setActiveTab('clues')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              activeTab === 'clues'
                ? 'bg-plum-deep text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Clues ({mystery.clues.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dossier')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              activeTab === 'dossier'
                ? 'bg-plum-deep text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Guest Dossier</span>
          </button>
        </div>

        {activeTab === 'clues' && (
          <span className="hidden text-xs font-semibold text-ink-soft sm:inline">
            Tap clues to check them off
          </span>
        )}
      </div>

      {activeTab === 'clues' ? (
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          {/* Case Question / Mischief Evidence Premise */}
          <div className="rounded-2xl border-2 border-amber-honey/35 bg-amber-soft/70 px-4 py-3.5">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-honey">
              <Search className="h-3.5 w-3.5" />
              Key Evidence (Pinpoints the Culprit)
            </div>
            <p className="text-sm font-bold leading-relaxed text-ink">
              {mystery.mischiefClue}
            </p>
          </div>

          {/* Interactive Clue Checklist */}
          <ul className="flex flex-col gap-2">
            {mystery.clues.map((clue, idx) => {
              const checked = checkedSet.has(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => onToggleClue(idx)}
                    aria-pressed={checked}
                    className={`flex min-h-[52px] w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition active:scale-[0.99] ${
                      checked
                        ? 'border-oak/70 bg-linen/75 text-ink-soft'
                        : 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-card-warm'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                        checked
                          ? 'border-teal-deep bg-teal-deep text-white'
                          : 'border-plum-deep/35 bg-plum-soft/60 text-plum-deep'
                      }`}
                    >
                      {checked ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : idx + 1}
                    </span>
                    <span
                      className={`text-sm leading-relaxed ${
                        checked ? 'line-through opacity-70' : 'font-medium'
                      }`}
                    >
                      {clue}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          {/* Suspects with charming bios */}
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-plum-deep">
              <Sparkles className="h-3.5 w-3.5" />
              Suspects
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {mystery.suspects.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start gap-3 rounded-2xl border border-oak bg-linen/55 px-3.5 py-2.5"
                >
                  <span className="mt-0.5 text-xl leading-none" aria-hidden="true">
                    {s.icon}
                  </span>
                  <div>
                    <div className="font-serif text-sm font-bold text-ink">{s.name}</div>
                    <p className="text-xs leading-relaxed text-ink-muted">{s.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Locations, Objects, and optional Motives */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-oak bg-card p-3">
              <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-plum-deep">
                Locations
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mystery.locations.map((loc) => (
                  <span
                    key={loc.id}
                    className="inline-flex items-center gap-1 rounded-full border border-oak bg-linen px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    <span aria-hidden="true">{loc.icon}</span>
                    {loc.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-oak bg-card p-3">
              <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-plum-deep">
                Objects
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mystery.objects.map((obj) => (
                  <span
                    key={obj.id}
                    className="inline-flex items-center gap-1 rounded-full border border-oak bg-linen px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    <span aria-hidden="true">{obj.icon}</span>
                    {obj.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {mystery.motives && mystery.motives.length > 0 && (
            <div className="rounded-2xl border border-oak bg-card p-3">
              <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-plum-deep">
                Motives
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mystery.motives.map((mot) => (
                  <span
                    key={mot.id}
                    className="inline-flex items-center gap-1 rounded-full border border-oak bg-linen px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    <span aria-hidden="true">{mot.icon}</span>
                    {mot.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
