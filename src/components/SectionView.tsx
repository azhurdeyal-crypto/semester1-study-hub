import { useId, useMemo, useState } from 'react';
import type { Chunk, Section } from '../lib/types';
import { Markdown } from './Markdown';
import { answerForQuestion, type QuestionAnswer } from '../lib/answers';

// Revealed state lasts for the browser session only (not persisted).
const revealed = new Map<string, boolean>();

export function AnswerBlock({ id, label, source }: { id: string; label: string; source: string }) {
  const [open, setOpen] = useState(revealed.get(id) ?? false);
  const panelId = useId();
  const toggle = () => {
    const next = !open;
    revealed.set(id, next);
    setOpen(next);
  };
  const lower = label.charAt(0).toLowerCase() + label.slice(1);
  return (
    <div className="answer-block" data-answer-id={id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="answer-label">{label}</span>
        <button
          type="button"
          className="btn btn-sm answer-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {open ? `Hide ${lower}` : `Show ${lower}`}
        </button>
      </div>
      <div id={panelId} className={`answer-body ${open ? '' : 'collapsed'}`} aria-hidden={!open}>
        <Markdown source={source} />
      </div>
    </div>
  );
}

export function ChunkView({ chunk, highlightExercise, answerFor }: { chunk: Chunk; highlightExercise?: string | null; answerFor?: (n: number) => QuestionAnswer }) {
  switch (chunk.kind) {
    case 'md':
      return <Markdown source={chunk.source} tasks={chunk.tasks} />;
    case 'exercises':
      return <Markdown source={chunk.source} exercises={chunk.items} highlightExercise={highlightExercise} answerFor={answerFor} />;
    case 'answers':
      return <AnswerBlock id={chunk.id} label={chunk.label} source={chunk.source} />;
    case 'schedule':
      return null;
  }
}

export function SectionView({
  section,
  highlightExercise,
  flash,
}: {
  section: Section;
  highlightExercise?: string | null;
  flash?: boolean;
}) {
  // The answer block of this section, split so each exercise can show its own answer.
  const answerFor = useMemo(() => {
    const block = section.chunks.find((c) => c.kind === 'answers');
    if (!block || block.kind !== 'answers') return undefined;
    return (n: number) => answerForQuestion(block.label, block.source, n);
  }, [section]);
  return (
    <section id={section.slug || undefined} className={`lazy-section scroll-mt-20 ${flash ? 'section-flash' : ''}`} aria-labelledby={section.slug ? `${section.slug}-h` : undefined}>
      {section.title && (
        <div className="md">
          <h2 className="sec-h" id={section.slug ? `${section.slug}-h` : undefined}>{section.title}</h2>
        </div>
      )}
      {section.chunks.map((c, i) => (
        <ChunkView key={i} chunk={c} highlightExercise={highlightExercise} answerFor={answerFor} />
      ))}
    </section>
  );
}
