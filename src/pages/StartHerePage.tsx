import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { course } from '../lib/content';
import { Markdown } from '../components/Markdown';
import { PageTitle } from '../components/ui';
import { ScheduleGrid } from './SchedulePage';

export default function StartHerePage() {
  const [params] = useSearchParams();
  const s = params.get('s');
  useEffect(() => {
    if (!s) return;
    const t = setTimeout(() => document.getElementById(s)?.scrollIntoView({ block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [s]);
  const { start } = course;
  return (
    <div>
      <PageTitle>{start.title}</PageTitle>
      <div className="main-col">
        <Markdown source={start.introSource} />
        {start.sections.map((sec) => (
          <section key={sec.slug} id={sec.slug} className="scroll-mt-20">
            <div className="md">
              <h2>{sec.title}</h2>
            </div>
            {sec.chunks.map((c, i) =>
              c.kind === 'schedule' ? (
                <div key={i} className="my-4">
                  <ScheduleGrid />
                </div>
              ) : c.kind === 'md' ? (
                <Markdown key={i} source={c.source} tasks={c.tasks} />
              ) : null,
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
