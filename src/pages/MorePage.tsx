import { Link } from 'react-router-dom';
import { PageTitle } from '../components/ui';
import { mistakeCount } from '../lib/progress';
import { useStore } from '../lib/store';

export default function MorePage() {
  const store = useStore();
  const m = mistakeCount(store);
  const items: Array<[string, string, string]> = [
    ['/start', 'Start here', 'Schedule, how to work, sources'],
    ['/schedule', 'Schedule', 'Week-by-week grid, trip dates and mock weeks'],
    ['/flashcards', 'Flashcards', 'Spaced repetition review'],
    ['/mistakes', `Mistakes${m ? ` (${m})` : ''}`, 'Exercises to redo'],
    ['/project', 'Java project checklist', 'Self-marking lists for the project'],
    ['/sync', 'Sync devices', 'Move your progress between phone and laptop'],
    ['/settings', 'Settings', 'Theme, dates, targets, export and import'],
  ];
  return (
    <div>
      <PageTitle>More</PageTitle>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map(([to, t, d]) => (
          <li key={to}>
            <Link to={to} className="card block p-4 hover:shadow-md">
              <span className="block font-semibold">{t}</span>
              <span className="muted block text-sm">{d}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
