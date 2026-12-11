import { getDb, isTauriRuntime } from "./db";
import { addWebAnchor, deleteWebAnchor } from "./webFallbackStore";
import type { MarketQuote, NewPriceAnchor, PriceAnchor } from "@/modules/market/PriceAnchorBoard";

export async function listMarketQuotes(): Promise<MarketQuote[]> {
  if (!isTauriRuntime()) return [];
  const db = await getDb();
  return db.select<MarketQuote[]>(
    `SELECT symbol, category, display_name, price, unit, retail_ref, change_pct, updated_at
     FROM market_quotes_cache
     ORDER BY category, symbol;`
  );
}

export async function listPriceAnchors(): Promise<PriceAnchor[]> {
  if (!isTauriRuntime()) return [];
  const db = await getDb();
  return db.select<PriceAnchor[]>(`SELECT * FROM price_anchors ORDER BY recorded_at DESC, id DESC;`);
}

export async function addPriceAnchor(entry: NewPriceAnchor): Promise<void> {
  if (!isTauriRuntime()) {
    addWebAnchor(entry);
    return;
  }
  const db = await getDb();
  await db.execute(
    `INSERT INTO price_anchors (
       symbol, category, label, anchor_price, quantity, unit,
       action_type, alert_low, alert_high, recorded_at, note
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,datetime('now','localtime'),$10);`,
    [
      entry.symbol, entry.category, entry.label, entry.anchor_price, entry.quantity,
      entry.unit, entry.action_type, entry.alert_low ?? null, entry.alert_high ?? null, entry.note ?? null,
    ]
  );
}

export async function deletePriceAnchor(id: number): Promise<void> {
  if (!isTauriRuntime()) {
    deleteWebAnchor(id);
    return;
  }
  const db = await getDb();
  await db.execute("DELETE FROM price_anchors WHERE id = $1;", [id]);
}
