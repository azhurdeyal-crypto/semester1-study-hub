import { Link } from 'react-router-dom';
import { course } from '../lib/content';
import { setChecklist, useStore } from '../lib/store';
import { Crumbs, PageTitle, ProgressBar } from '../components/ui';
import { MarkdownInline } from '../components/Markdown';

export default function ProjectPage() {
  const store = useStore();
  const lessons = course.modules.PROG5121.lessons.filter((l) => l.tasks.length > 0);
  const all = lessons.flatMap((l) => l.tasks);
  const done = all.filter((t) => store.checklists[t.id]).length;
  return (
    <div>
      <Crumbs items={[{ to: '/module/PROG5121', label: 'Java' }, { label: 'Project checklist' }]} />
      <PageTitle sub="Java is assessed by the project, not an exam. These are the self-marking lists from the project lessons.">Project checklist</PageTitle>
      <div className="card mb-6 p-4">
        <div className="mb-1 flex justify-between text-sm font-medium">
          <span>Overall</span>
          <span>{done} of {all.length} ticked</span>
        </div>
        <ProgressBar value={done} max={all.length} code="PROG5121" label="Project checklist progress" />
      </div>
      {lessons.map((l) => {
        const bySection = new Map<string, typeof l.tasks>();
        for (const t of l.tasks) {
          const slug = t.id.split('#')[1];
          bySection.set(slug, [...(bySection.get(slug) ?? []), t]);
        }
        return (
          <section key={l.id} className="mb-8" aria-labelledby={`h-${l.id}`}>
            <h2 id={`h-${l.id}`} className="mb-2 text-xl font-bold">
              <Link to={`/lesson/${l.id}`} className="underline-offset-2 hover:underline">{l.title}</Link>
            </h2>
            {[...bySection.entries()].map(([slug, tasks]) => {
              const sec = l.sections.find((s) => s.slug === slug);
              const ticked = tasks.filter((t) => store.checklists[t.id]).length;
              return (
                <div key={slug} className="card mb-3 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-semibold">{sec?.title ?? 'Checklist'}</h3>
                    <span className="muted text-sm">{ticked}/{tasks.length}</span>
                  </div>
                  <ul className="space-y-1">
                    {tasks.map((t) => (
                      <li key={t.id}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-[var(--surface-2)]">
                          <input
                            type="checkbox"
                            className="mt-1 h-5 w-5 shrink-0 accent-orange-600"
                            checked={!!store.checklists[t.id]}
                            onChange={(e) => setChecklist(t.id, e.target.checked)}
                          />
                          <span className={store.checklists[t.id] ? 'muted line-through' : ''}>
                            <MarkdownInline source={t.text} />
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
