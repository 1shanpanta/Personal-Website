const TOTAL = /([\d,]+)\s*\n?\s*contributions/;
const DAY = /data-date="([\d-]+)" id="(contribution-day-component-\d-\d+)"/g;
const COUNT = /for="(contribution-day-component-\d-\d+)"[^>]*>([\d,]+) contribution/g;

export type Contributions = {
  total: string;
  days: { date: string; count: number }[];
};

// Read the public calendar once per static build. Omit what is unavailable.
export async function getContributions(user: string): Promise<Contributions> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { accept: "text/html" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return { total: "", days: [] };
    const html = await res.text();
    // Days without activity have no number in their tooltip, so they stay absent here.
    const counts = new Map([...html.matchAll(COUNT)].map(([, id, n]) => [id, Number(n.replaceAll(",", ""))]));
    const days = [...html.matchAll(DAY)].map(([, date, id]) => ({ date, count: counts.get(id) ?? 0 }));
    return { total: TOTAL.exec(html)?.[1] ?? "", days };
  } catch {
    return { total: "", days: [] };
  }
}
