// Class strings for looks: joined from parts, never from template literals (NSH drops a class name
// built in a template that contains spaces, a pitfall shadcn-nsh's lookClasses worked around).

/** The classes joined with single spaces; false, null, undefined and empty parts are skipped. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  let out = "";
  for (const part of parts) {
    if (!part) continue;
    out = out ? out + " " + part : part;
  }
  return out;
}
