// Syntax highlighting, kept in its own chunk and only loaded when a lesson has code.
import hljs from 'highlight.js/lib/core';
import java from 'highlight.js/lib/languages/java';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';

hljs.registerLanguage('java', java);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('json', json);

export const HIGHLIGHT_LANGS = ['java', 'xml', 'yaml', 'bash', 'sql', 'json'];

export function highlight(text: string, lang: string): string {
  return hljs.highlight(text, { language: lang, ignoreIllegals: true }).value;
}
