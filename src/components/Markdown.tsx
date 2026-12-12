import { createContext, memo, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Element, ElementContent } from 'hast';
import type { ExerciseItem, TaskItem } from '../lib/types';
import { markExercise, setChecklist, useStore } from '../lib/store';

const remarkPlugins = [remarkGfm];

/** Per-render context so list items know whether they are exercises or tasks. */
interface MdContext {
  exercises?: Map<number, ExerciseItem>;
  tasks?: Map<number, TaskItem>;
  highlightExercise?: string | null;
}
const Ctx = createContext<MdContext>({});
const TaskCtx = createContext<TaskItem | null>(null);
const ListDepth = createContext(0);

function hastText(node: ElementContent | Element): string {
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return node.children.map(hastText).join('');
  return '';
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-sm"
      aria-label="Copy code to clipboard"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? 'Copied ✓' : 'Copy'}
    </button>
  );
}

/** KaTeX (about 270 KB) is only fetched when a lesson actually contains a formula. */
function Latex({ text }: { text: string }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    void Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([k]) => {
      if (cancelled) return;
      try {
        setHtml(k.default.renderToString(text, { displayMode: true, throwOnError: false, output: 'htmlAndMathml' }));
      } catch {
        setHtml(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [text]);
  if (html === null) {
    return (
      <div className="latex-block" role="math" aria-label={text}>
        <code>{text}</code>
      </div>
    );
  }
  return <div className="latex-block" role="math" aria-label={text} dangerouslySetInnerHTML={{ __html: html }} />;
}

const HIGHLIGHTABLE = new Set(['java', 'xml', 'yaml', 'bash', 'sql', 'json']);
const ALIASES: Record<string, string> = { html: 'xml', sh: 'bash', shell: 'bash' };
let highlightModule: Promise<typeof import('../lib/highlight')> | null = null;

/** Highlights a block only when it is near the viewport, using idle time, so lessons open quickly. */
function CodeText({ lang, text }: { lang: string; text: string }) {
  const [html, setHtml] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const language = ALIASES[lang] ?? lang;
  useEffect(() => {
    setHtml(null);
    if (!HIGHLIGHTABLE.has(language) || !ref.current) return;
    let cancelled = false;
    const run = () => {
      highlightModule ??= import('../lib/highlight');
      void highlightModule.then((m) => {
        if (!cancelled) setHtml(m.highlight(text, language));
      });
    };
    const idle = (fn: () => void) =>
      'requestIdleCallback' in window ? (window as Window & { requestIdleCallback: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 50);
    if (!('IntersectionObserver' in window)) {
      idle(run);
      return () => {
        cancelled = true;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          idle(run);
        }
      },
      { rootMargin: '900px 0px' },
    );
    io.observe(ref.current);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [language, text]);
  return html === null ? <code ref={ref}>{text}</code> : <code ref={ref} className="hljs" dangerouslySetInnerHTML={{ __html: html }} />;
}

function PreBlock({ node }: { node?: Element }) {
  const codeEl = node?.children.find((c): c is Element => c.type === 'element' && c.tagName === 'code');
  const classes = (codeEl?.properties?.className as string[] | undefined) ?? [];
  const lang = classes.find((c) => c.startsWith('language-'))?.slice(9) ?? '';
  const text = codeEl ? hastText(codeEl).replace(/\n$/, '') : '';
  if (lang === 'latex') return <Latex text={text} />;
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{lang || 'code'}</span>
        <CopyButton text={text} />
      </div>
      <pre className={lang === 'text' ? 'text-block' : undefined} tabIndex={0}>
        <CodeText lang={lang} text={text} />
      </pre>
    </div>
  );
}

function ExerciseLi({ item, children }: { item: ExerciseItem; children: ReactNode }) {
  const store = useStore();
  const { highlightExercise } = useContext(Ctx);
  const result = store.exercises[item.id]?.result;
  const set = (r: 'right' | 'wrong') => markExercise(item.id, result === r ? null : r);
  const highlight = highlightExercise === item.id;
  useEffect(() => {
    if (!highlight) return;
    document.querySelector(`[data-exid="${CSS.escape(item.id)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [highlight, item.id]);
  return (
    <li
      className={`exercise-item ${result === 'right' ? 'is-right' : result === 'wrong' ? 'is-wrong' : ''} ${highlight ? 'highlight' : ''}`}
      data-exid={item.id}
      value={item.n}
    >
      <span className="exercise-num" aria-hidden="true">
        {item.n}.
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="exercise-actions flex shrink-0 gap-1" role="group" aria-label={`Mark exercise ${item.n}`}>
        <button
          type="button"
          className={`btn btn-sm ${result === 'right' ? 'btn-primary' : ''}`}
          style={result === 'right' ? { background: '#15803d', borderColor: '#15803d' } : undefined}
          aria-pressed={result === 'right'}
          title="I got it right"
          onClick={() => set('right')}
        >
          ✓ <span className="hidden sm:inline">Got it</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${result === 'wrong' ? 'btn-danger' : ''}`}
          aria-pressed={result === 'wrong'}
          title="I got it wrong"
          onClick={() => set('wrong')}
        >
          ✗ <span className="hidden sm:inline">Got it wrong</span>
        </button>
      </div>
    </li>
  );
}

function TaskCheckbox() {
  const task = useContext(TaskCtx);
  const store = useStore();
  if (!task) return <input type="checkbox" disabled />;
  const checked = !!store.checklists[task.id];
  return (
    <input
      type="checkbox"
      className="mr-2 h-4 w-4 align-middle accent-indigo-600"
      checked={checked}
      onChange={(e) => setChecklist(task.id, e.target.checked)}
      aria-label={task.text}
    />
  );
}

const components: Components = {
  pre: PreBlock as Components['pre'],
  table: ({ children }) => (
    <div className="table-wrap" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  a: ({ href, children }) => {
    const external = !!href && /^https?:/i.test(href);
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
  input: ({ type }) => (type === 'checkbox' ? <TaskCheckbox /> : <input type={type} disabled />),
  ol: function Ol({ node, children, ...rest }) {
    const ctx = useContext(Ctx);
    const depth = useContext(ListDepth);
    const isExercise = depth === 0 && !!ctx.exercises && node?.position && ctx.exercises.has(node.children.find((c) => c.type === 'element')?.position?.start.line ?? -1);
    return (
      <ListDepth.Provider value={depth + 1}>
        <ol {...rest} className={isExercise ? 'exercise-list' : undefined}>
          {children}
        </ol>
      </ListDepth.Provider>
    );
  },
  ul: function Ul({ node: _node, children, className }) {
    const depth = useContext(ListDepth);
    return (
      <ListDepth.Provider value={depth + 1}>
        <ul className={className}>{children}</ul>
      </ListDepth.Provider>
    );
  },
  li: function Li({ node, children, className }) {
    const ctx = useContext(Ctx);
    const depth = useContext(ListDepth);
    const line = node?.position?.start.line ?? -1;
    if (depth === 1 && ctx.exercises?.has(line)) {
      return <ExerciseLi item={ctx.exercises.get(line)!}>{children}</ExerciseLi>;
    }
    const task = ctx.tasks?.get(line);
    if (task) {
      return (
        <TaskCtx.Provider value={task}>
          <li className={className}>{children}</li>
        </TaskCtx.Provider>
      );
    }
    return <li className={className}>{children}</li>;
  },
};

export interface MarkdownProps {
  source: string;
  exercises?: ExerciseItem[];
  tasks?: TaskItem[];
  highlightExercise?: string | null;
  wide?: boolean;
  className?: string;
}

function MarkdownImpl({ source, exercises, tasks, highlightExercise, wide, className }: MarkdownProps) {
  const ctx = useMemo<MdContext>(
    () => ({
      exercises: exercises ? new Map(exercises.map((e) => [e.line, e])) : undefined,
      tasks: tasks && tasks.length ? new Map(tasks.map((t) => [t.line, t])) : undefined,
      highlightExercise,
    }),
    [exercises, tasks, highlightExercise],
  );
  return (
    <div className={`md ${wide ? 'md-wide' : ''} ${className ?? ''}`}>
      <Ctx.Provider value={ctx}>
        <ListDepth.Provider value={0}>
          <ReactMarkdown remarkPlugins={remarkPlugins} components={components}>
            {source}
          </ReactMarkdown>
        </ListDepth.Provider>
      </Ctx.Provider>
    </div>
  );
}

export const Markdown = memo(MarkdownImpl);

/** Inline Markdown (a single paragraph without block margins), for card faces and list text. */
export function MarkdownInline({ source, className }: { source: string; className?: string }) {
  const inlineComponents = useMemo<Components>(
    () => ({ ...components, p: ({ children }) => <span className="block">{children}</span> }),
    [],
  );
  return (
    <div className={`md md-wide ${className ?? ''}`}>
      <ReactMarkdown remarkPlugins={remarkPlugins} components={inlineComponents}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
