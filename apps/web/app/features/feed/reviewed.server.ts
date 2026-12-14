import type { PoolResponse, TimelineResponse } from "@aihot/contracts/site";
import { loadOr404 } from "../../lib/api.server";
import { apiIn, type Locale } from "../../lib/i18n";
import { hasFeedFilters } from "../../lib/seo";

// Only a genuinely empty list is eligible. A normal empty search/category on a running site
// must stay empty. Check the unfiltered list only if this was a filtered request with no hits.
export async function unpublishedFeed(data: TimelineResponse | PoolResponse, locale: Locale, signal: AbortSignal) {
  if (locale !== "zh" || data.filters?.tag || data.filters?.channel === "x") return false;
  if ("cards" in data) {
    if (data.cards.length || data.nextCursor || data.hot?.length) return false;
    if (!hasFeedFilters(data.filters)) return true;
    const first = await loadOr404<TimelineResponse>(apiIn("/timeline", locale), { signal });
    return !first.cards.length && !first.nextCursor && !first.hot?.length;
  }
  if (data.total || data.items.length || data.page !== 1) return false;
  if (!hasFeedFilters(data.filters) && !data.filters?.q) return true;
  const first = await loadOr404<PoolResponse>(apiIn("/pool", locale), { signal });
  return first.total === 0;
}
