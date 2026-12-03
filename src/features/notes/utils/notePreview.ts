export interface NotePreview {
  title: string;
  body: string[];
}

const namedEntities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** MDXEditor escapes some characters (e.g. trailing spaces as `&#x20;`); decode them for display. */
const decodeEntities = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const value =
        code[1].toLowerCase() === "x"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    return namedEntities[code.toLowerCase()] ?? match;
  });

// Strip markdown first, then decode entities so decoded "<", "*" etc. stay literal.
const stripInline = (line: string) =>
  decodeEntities(
    line
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/(\*\*|__)(.+?)\1/g, "$2")
      .replace(/(\*|_)(.+?)\1/g, "$2")
      .replace(/~~(.+?)~~/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
  ).trim();

const toPreviewLine = (raw: string): string | null => {
  const line = raw.trim();
  if (!line) return null;
  if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) return null;
  if (/^\|?\s*:?-{2,}/.test(line)) return null; // table separator row
  if (line.startsWith("|")) {
    return line
      .split("|")
      .map((cell) => stripInline(cell))
      .filter(Boolean)
      .join(" · ");
  }
  const task = line.match(/^[-*+]\s+\[( |x|X)\]\s+(.*)$/);
  if (task) return `${task[1].trim() ? "☑" : "☐"} ${stripInline(task[2])}`;
  const bullet = line.match(/^[-*+]\s+(.*)$/);
  if (bullet) return `• ${stripInline(bullet[1])}`;
  const ordered = line.match(/^(\d+)[.)]\s+(.*)$/);
  if (ordered) return `${ordered[1]}. ${stripInline(ordered[2])}`;
  return stripInline(line.replace(/^#{1,6}\s+/, "").replace(/^>\s?/, ""));
};

/** Turns note markdown into a lightweight, plain-text preview (title + body lines). */
export const getNotePreview = (
  markdown: string,
  maxBodyLines = 12
): NotePreview => {
  const lines = markdown.split(/\r?\n/);
  let title = "";
  const body: string[] = [];

  for (const raw of lines) {
    const isHeading = /^\s*#{1,6}\s+/.test(raw);
    const text = toPreviewLine(raw);
    if (text === null || text === "") continue;
    if (!title && body.length === 0 && isHeading) {
      title = text;
      continue;
    }
    body.push(text);
    if (body.length >= maxBodyLines) break;
  }

  return { title, body };
};
