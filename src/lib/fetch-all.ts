const PAGE = 1000

interface Query<T> {
  gt(column: string, value: string): Query<T>
  order(column: string): Query<T>
  limit(count: number): PromiseLike<{ data: T[] | null; error: { message: string } | null }>
}

/**
 * Loads every row of a query. The API returns at most 1,000 rows per request and
 * gives no sign that it left some out. Pages by id rather than by offset, so rows
 * added or removed meanwhile can't make it skip any. The query must select `id`,
 * and rows come back in id order.
 */
export async function fetchAll<T extends { id: string }>(query: () => unknown): Promise<T[]> {
  const rows: T[] = []
  while (true) {
    let page = (query() as Query<T>).order("id")
    if (rows.length > 0) page = page.gt("id", rows[rows.length - 1].id)
    const { data, error } = await page.limit(PAGE)
    if (error) throw new Error(error.message)
    // Read until a page is empty: the server's own limit may be below PAGE.
    if (!data || data.length === 0) return rows
    rows.push(...data)
  }
}

/** Newest first, for ISO timestamps. */
export function byNewest<K extends string>(column: K) {
  return (a: Record<K, string | null>, b: Record<K, string | null>) =>
    (b[column] ?? "").localeCompare(a[column] ?? "")
}
