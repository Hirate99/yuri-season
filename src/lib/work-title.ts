/** What follows is a continuation of the name, or a second work. */
const dependentStart = /^[的与和及、，。：×＆&+《]/u;

/** Drops a leading "《work》" from a headline shown where the work is already named. */
export function titleWithinWork(title: string, workTitle: string | null): string {
  // Headlines often leave out a "〜subtitle〜".
  const names = workTitle ? [workTitle, workTitle.replace(/\s*[〜～].*$/u, "")] : [];
  const prefix = names.map((name) => `《${name}》`).find((name) => title.startsWith(name));
  if (!prefix) return title;

  const rest = title.slice(prefix.length).trim();

  return rest && !dependentStart.test(rest) ? rest : title;
}
