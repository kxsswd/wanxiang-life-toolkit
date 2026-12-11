import { getDb } from "./db";
import type {
  GlobalSearchHit,
  ImportSummary,
  KnowledgePackPayload,
  SearchModule,
} from "@/types/knowledgePack";

let importMutex: Promise<unknown> = Promise.resolve();

export function importKnowledgePack(
  payload: KnowledgePackPayload
): Promise<ImportSummary> {
  const run = async (): Promise<ImportSummary> => {
    if (!payload?.pack?.id || !payload?.pack?.version) {
      throw new Error("无效的知识包：缺少 pack.id 或 pack.version");
    }

    const db = await getDb();
    const packId = payload.pack.id;
    const counts: Record<string, number> = {
      electricity_tariffs: 0,
      fabric_fibers: 0,
      chemical_ingredients: 0,
      chemical_incompatibilities: 0,
      seasonal_produce: 0,
      regional_specialties: 0,
      survival_guides: 0,
      tool_manuals: 0,
    };

    await db.execute("BEGIN IMMEDIATE;");
    try {
      await db.execute(
        `INSERT INTO knowledge_packs (id, name, version, author, imported_at)
         VALUES ($1, $2, $3, $4, datetime('now'))
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           version = excluded.version,
           author = excluded.author,
           imported_at = excluded.imported_at;`,
        [packId, payload.pack.name, payload.pack.version, payload.pack.author ?? null]
      );

      for (const item of payload.electricity_tariffs ?? []) {
        await db.execute(
          `INSERT INTO electricity_tariffs (
             id, region_code, region_name, user_type, billing_mode, voltage_level,
             season_months, time_slots_json, tiers_json, demand_fee, effective_date, notes, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           ON CONFLICT(id) DO UPDATE SET
             region_code=excluded.region_code, region_name=excluded.region_name,
             user_type=excluded.user_type, billing_mode=excluded.billing_mode,
             voltage_level=excluded.voltage_level, season_months=excluded.season_months,
             time_slots_json=excluded.time_slots_json, tiers_json=excluded.tiers_json,
             demand_fee=excluded.demand_fee, effective_date=excluded.effective_date,
             notes=excluded.notes, pack_id=excluded.pack_id;`,
          [
            item.id, item.region_code, item.region_name, item.user_type, item.billing_mode,
            item.voltage_level ?? null, JSON.stringify(item.season_months),
            JSON.stringify(item.time_slots), item.tiers ? JSON.stringify(item.tiers) : null,
            item.demand_fee ?? null, item.effective_date, item.notes ?? null, packId,
          ]
        );
        counts.electricity_tariffs++;
      }

      for (const item of payload.fabric_fibers ?? []) {
        await db.execute(
          `INSERT INTO fabric_fibers (
             id, standard_name, category, trade_aliases, craft_variants,
             scores_json, blend_rules_json, care_warnings, summary, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           ON CONFLICT(id) DO UPDATE SET
             standard_name=excluded.standard_name, category=excluded.category,
             trade_aliases=excluded.trade_aliases, craft_variants=excluded.craft_variants,
             scores_json=excluded.scores_json, blend_rules_json=excluded.blend_rules_json,
             care_warnings=excluded.care_warnings, summary=excluded.summary,
             pack_id=excluded.pack_id;`,
          [
            item.id, item.standard_name, item.category, JSON.stringify(item.trade_aliases),
            item.craft_variants ? JSON.stringify(item.craft_variants) : null,
            JSON.stringify(item.scores), JSON.stringify(item.blend_rules),
            JSON.stringify(item.care_warnings), item.summary, packId,
          ]
        );
        counts.fabric_fibers++;
      }

      for (const item of payload.chemical_ingredients ?? []) {
        await db.execute(
          `INSERT INTO chemical_ingredients (
             id, name, aliases, domain, unit, effective_min,
             optimal_range, safe_upper_limit, dose_effects_json, overdose_risks, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT(id) DO UPDATE SET
             name=excluded.name, aliases=excluded.aliases, domain=excluded.domain,
             unit=excluded.unit, effective_min=excluded.effective_min,
             optimal_range=excluded.optimal_range, safe_upper_limit=excluded.safe_upper_limit,
             dose_effects_json=excluded.dose_effects_json, overdose_risks=excluded.overdose_risks,
             pack_id=excluded.pack_id;`,
          [
            item.id, item.name, JSON.stringify(item.aliases), item.domain, item.unit,
            item.effective_min ?? null, item.optimal_range, item.safe_upper_limit ?? null,
            JSON.stringify(item.dose_effects), item.overdose_risks, packId,
          ]
        );
        counts.chemical_ingredients++;
      }

      for (const item of payload.chemical_incompatibilities ?? []) {
        await db.execute(
          `INSERT INTO chemical_incompatibilities (
             id, ingredient_a_id, ingredient_b_id, severity,
             reaction_summary, emergency_action, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7)
           ON CONFLICT(id) DO UPDATE SET
             ingredient_a_id=excluded.ingredient_a_id, ingredient_b_id=excluded.ingredient_b_id,
             severity=excluded.severity, reaction_summary=excluded.reaction_summary,
             emergency_action=excluded.emergency_action, pack_id=excluded.pack_id;`,
          [
            item.id, item.ingredient_a_id, item.ingredient_b_id, item.severity,
            item.reaction_summary, item.emergency_action, packId,
          ]
        );
        counts.chemical_incompatibilities++;
      }

      for (const item of payload.seasonal_produce ?? []) {
        await db.execute(
          `INSERT INTO seasonal_produce (
             id, name, category, solar_terms_json, peak_months_json,
             region_offset_json, picking_tips, storage_tips, cold_storage_warn, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           ON CONFLICT(id) DO UPDATE SET
             name=excluded.name, category=excluded.category,
             solar_terms_json=excluded.solar_terms_json, peak_months_json=excluded.peak_months_json,
             region_offset_json=excluded.region_offset_json, picking_tips=excluded.picking_tips,
             storage_tips=excluded.storage_tips, cold_storage_warn=excluded.cold_storage_warn,
             pack_id=excluded.pack_id;`,
          [
            item.id, item.name, item.category, JSON.stringify(item.solar_terms),
            JSON.stringify(item.peak_months),
            item.region_offset ? JSON.stringify(item.region_offset) : null,
            item.picking_tips, item.storage_tips, item.cold_storage_warn ?? null, packId,
          ]
        );
        counts.seasonal_produce++;
      }

      for (const item of payload.regional_specialties ?? []) {
        await db.execute(
          `INSERT INTO regional_specialties (
             id, name, category, province, city, core_origin, surrounding_origins,
             wholesale_hubs, is_gi_certified, flavor_profile, best_buy_months, anti_fake_tips, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           ON CONFLICT(id) DO UPDATE SET
             name=excluded.name, category=excluded.category, province=excluded.province,
             city=excluded.city, core_origin=excluded.core_origin,
             surrounding_origins=excluded.surrounding_origins, wholesale_hubs=excluded.wholesale_hubs,
             is_gi_certified=excluded.is_gi_certified, flavor_profile=excluded.flavor_profile,
             best_buy_months=excluded.best_buy_months, anti_fake_tips=excluded.anti_fake_tips,
             pack_id=excluded.pack_id;`,
          [
            item.id, item.name, item.category, item.province, item.city, item.core_origin,
            item.surrounding_origins ?? null, item.wholesale_hubs ?? null,
            item.is_gi_certified, item.flavor_profile,
            JSON.stringify(item.best_buy_months), item.anti_fake_tips, packId,
          ]
        );
        counts.regional_specialties++;
      }

      for (const item of payload.survival_guides ?? []) {
        await db.execute(
          `INSERT INTO survival_guides (
             id, title, scenario, symptom_keywords, golden_window,
             redlines_json, steps_json, kit_checklist_json, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT(id) DO UPDATE SET
             title=excluded.title, scenario=excluded.scenario,
             symptom_keywords=excluded.symptom_keywords, golden_window=excluded.golden_window,
             redlines_json=excluded.redlines_json, steps_json=excluded.steps_json,
             kit_checklist_json=excluded.kit_checklist_json, pack_id=excluded.pack_id;`,
          [
            item.id, item.title, item.scenario, JSON.stringify(item.symptom_keywords),
            item.golden_window ?? null, JSON.stringify(item.redlines),
            JSON.stringify(item.steps),
            item.kit_checklist ? JSON.stringify(item.kit_checklist) : null, packId,
          ]
        );
        counts.survival_guides++;
      }

      for (const item of payload.tool_manuals ?? []) {
        await db.execute(
          `INSERT INTO tool_manuals (
             id, tool_name, category, symptom_keywords, ppe_checklist_json,
             safety_redlines, steps_json, spec_table_json, pack_id
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT(id) DO UPDATE SET
             tool_name=excluded.tool_name, category=excluded.category,
             symptom_keywords=excluded.symptom_keywords, ppe_checklist_json=excluded.ppe_checklist_json,
             safety_redlines=excluded.safety_redlines, steps_json=excluded.steps_json,
             spec_table_json=excluded.spec_table_json, pack_id=excluded.pack_id;`,
          [
            item.id, item.tool_name, item.category, JSON.stringify(item.symptom_keywords),
            JSON.stringify(item.ppe_checklist), JSON.stringify(item.safety_redlines),
            JSON.stringify(item.steps),
            item.spec_table ? JSON.stringify(item.spec_table) : null, packId,
          ]
        );
        counts.tool_manuals++;
      }

      await rebuildSearchIndexInTx(db);
      await db.execute("COMMIT;");
      return { packId, version: payload.pack.version, counts };
    } catch (err) {
      await db.execute("ROLLBACK;");
      throw err;
    }
  };

  const next = importMutex.then(run, run);
  importMutex = next.catch(() => {});
  return next;
}

async function rebuildSearchIndexInTx(db: Awaited<ReturnType<typeof getDb>>) {
  await db.execute("DELETE FROM global_search_fts;");

  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'tariff', id, region_name || ' · ' || CASE user_type WHEN 'residential' THEN '居民电价' ELSE '工商业电价' END,
           region_code || ' ' || region_name || ' ' || COALESCE(voltage_level, ''), COALESCE(notes, '')
    FROM electricity_tariffs;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'fabric', id, standard_name, trade_aliases || ' ' || COALESCE(craft_variants, ''), summary
    FROM fabric_fibers;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'chemical', id, name, aliases || ' ' || domain, '最佳区间：' || optimal_range || '；' || overdose_risks
    FROM chemical_ingredients;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'produce', id, name, solar_terms_json || ' ' || category, picking_tips
    FROM seasonal_produce;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'regional', id, name, province || ' ' || city || ' ' || core_origin, flavor_profile
    FROM regional_specialties;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'survival', id, title, symptom_keywords || ' ' || scenario, COALESCE(golden_window, '') || ' ' || redlines_json
    FROM survival_guides;
  `);
  await db.execute(`
    INSERT INTO global_search_fts (module, record_id, title, keywords, snippet)
    SELECT 'tool', id, tool_name, symptom_keywords || ' ' || category, safety_redlines
    FROM tool_manuals;
  `);
}

function sanitizeFtsQuery(input: string): string {
  return input
    .replace(/["*^():-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => `"${token}"*`)
    .join(" ");
}

export async function searchGlobal(
  rawQuery: string,
  options?: { module?: SearchModule; limit?: number }
): Promise<GlobalSearchHit[]> {
  const q = rawQuery.trim();
  if (!q) return [];

  const db = await getDb();
  const limit = options?.limit ?? 20;
  const moduleFilter = options?.module;
  const hasCjk = /[\u4e00-\u9fff]/.test(q);

  if (hasCjk) {
    const likePattern = `%${q}%`;
    if (moduleFilter) {
      return db.select<GlobalSearchHit[]>(
        `SELECT module, record_id, title, keywords, snippet
         FROM global_search_fts
         WHERE module = $1 AND (title LIKE $2 OR keywords LIKE $2 OR snippet LIKE $2)
         ORDER BY CASE WHEN title LIKE $2 THEN 0 WHEN keywords LIKE $2 THEN 1 ELSE 2 END
         LIMIT $3;`,
        [moduleFilter, likePattern, limit]
      );
    }
    return db.select<GlobalSearchHit[]>(
      `SELECT module, record_id, title, keywords, snippet
       FROM global_search_fts
       WHERE title LIKE $1 OR keywords LIKE $1 OR snippet LIKE $1
       ORDER BY CASE WHEN title LIKE $1 THEN 0 WHEN keywords LIKE $1 THEN 1 ELSE 2 END
       LIMIT $2;`,
      [likePattern, limit]
    );
  }

  const ftsQuery = sanitizeFtsQuery(q);
  if (!ftsQuery) return [];

  if (moduleFilter) {
    return db.select<GlobalSearchHit[]>(
      `SELECT module, record_id, title, keywords, snippet
       FROM global_search_fts
       WHERE global_search_fts MATCH $1 AND module = $2
       ORDER BY bm25(global_search_fts)
       LIMIT $3;`,
      [ftsQuery, moduleFilter, limit]
    );
  }

  return db.select<GlobalSearchHit[]>(
    `SELECT module, record_id, title, keywords, snippet
     FROM global_search_fts
     WHERE global_search_fts MATCH $1
     ORDER BY bm25(global_search_fts)
     LIMIT $2;`,
    [ftsQuery, limit]
  );
}
