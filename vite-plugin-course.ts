// Parses content/*.md at build time (and again whenever a content file changes in dev).
// Two virtual modules are served:
//   virtual:course       the parsed course, without the plain text used only for search
//   virtual:search-docs  the search documents, loaded only when the Search page opens
// This keeps the Markdown parser and the search text out of the browser's start-up path.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { buildCourse } from './src/lib/parser.ts';
import { buildSearchDocs } from './src/lib/searchdocs.ts';
import type { Course, Section } from './src/lib/types.ts';

const COURSE = 'virtual:course';
const SEARCH = 'virtual:search-docs';
const resolved = (id: string) => '\0' + id;

function slimSection(s: Section): Section {
  return {
    ...s,
    text: '',
    answerText: '',
    chunks: s.chunks.map((c) => (c.kind === 'answers' ? { ...c, text: '' } : c)),
  };
}

/** The same course with the search-only plain text removed. */
export function slimCourse(course: Course): Course {
  const modules = { ...course.modules };
  for (const code of Object.keys(modules) as Array<keyof typeof modules>) {
    const m = modules[code];
    modules[code] = {
      ...m,
      lessons: m.lessons.map((l) => ({ ...l, sections: l.sections.map(slimSection) })),
      mock: m.mock ? { ...m.mock, sections: [] } : undefined,
    };
  }
  return { ...course, start: { ...course.start, sections: course.start.sections.map(slimSection) }, modules };
}

export function coursePlugin(contentDir = 'content'): Plugin {
  const dir = resolve(process.cwd(), contentDir);
  let cache: Course | null = null;

  function parse(addWatch: (p: string) => void): Course {
    if (cache) return cache;
    const files: Record<string, string> = {};
    for (const name of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const path = join(dir, name);
      addWatch(path);
      files[`/${contentDir}/${name}`] = readFileSync(path, 'utf8');
    }
    cache = buildCourse(files);
    return cache;
  }

  // JSON.parse of a string is much faster than evaluating a large object literal.
  const asModule = (data: unknown) => `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});`;

  return {
    name: 'course-content',
    resolveId(id) {
      if (id === COURSE || id === SEARCH) return resolved(id);
      return undefined;
    },
    load(id) {
      if (id === resolved(COURSE)) return asModule(slimCourse(parse((p) => this.addWatchFile(p))));
      if (id === resolved(SEARCH)) return asModule(buildSearchDocs(parse((p) => this.addWatchFile(p))));
      return undefined;
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir) && file.endsWith('.md')) {
        cache = null;
        for (const id of [COURSE, SEARCH]) {
          const mod = server.moduleGraph.getModuleById(resolved(id));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
        return [];
      }
      return undefined;
    },
    buildStart() {
      cache = null;
    },
  };
}
