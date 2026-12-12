declare module 'virtual:course' {
  const course: import('./lib/types').Course;
  export default course;
}

declare module 'virtual:search-docs' {
  const docs: import('./lib/searchdocs').SearchDoc[];
  export default docs;
}
