const TOTAL = /([\d,]+)\s*\n?\s*contributions/;

// Read the public calendar once per static build. Omit unavailable counts.
export async function getContributionTotal(user: string): Promise<string> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { accept: "text/html" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return "";
    return TOTAL.exec(await res.text())?.[1] ?? "";
  } catch {
    return "";
  }
}
