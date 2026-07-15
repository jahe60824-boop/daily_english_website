import { and, asc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { dailyVocabulary } from "../../../db/schema";

export const dynamic = "force-dynamic";

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
type CefrLevel = (typeof levels)[number];

type DictionaryTranslation = { language?: { code?: string }; word?: string };
type DictionarySense = {
  definition?: string;
  examples?: string[];
  antonyms?: string[];
  translations?: DictionaryTranslation[];
};
type DictionaryEntry = {
  partOfSpeech?: string;
  pronunciations?: { type?: string; text?: string; tags?: string[] }[];
  antonyms?: string[];
  senses?: DictionarySense[];
};
type DictionaryResponse = {
  entries?: DictionaryEntry[];
  source?: { url?: string };
};

const cefrSources = {
  foundation: [
    "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv",
    "https://cdn.jsdelivr.net/gh/openlanguageprofiles/olp-en-cefrj@master/cefrj-vocabulary-profile-1.5.csv",
  ],
  advanced: [
    "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv",
    "https://cdn.jsdelivr.net/gh/openlanguageprofiles/olp-en-cefrj@master/octanove-vocabulary-profile-c1c2-1.0.csv",
  ],
};

function taipeiDateKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

function parseCsvRow(row: string) {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const character = row[index];
    if (character === '"') {
      if (quoted && row[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += character;
    }
  }
  fields.push(field);
  return fields;
}

function seededShuffle<T>(values: T[], seedText: string) {
  let seed = 2166136261;
  for (const character of seedText) {
    seed ^= character.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }
  const shuffled = [...values];
  const random = () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

async function fetchJson<T>(url: string, timeout = 4500): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`Online source returned ${response.status}`);
  return response.json() as Promise<T>;
}

async function translateMany(values: string[]) {
  const separator = "\n@@@\n";
  const groups: { indexes: number[]; values: string[] }[] = [];
  for (const [index, value] of values.entries()) {
    const group = groups.at(-1);
    const nextLength = (group?.values.join(separator).length ?? 0) + separator.length + value.length;
    if (!group || nextLength > 360) groups.push({ indexes: [index], values: [value] });
    else {
      group.indexes.push(index);
      group.values.push(value);
    }
  }
  const translated = [...values];
  await Promise.all(groups.map(async (group) => {
    try {
      const query = new URLSearchParams({ q: group.values.join(separator), langpair: "en|zh-TW" });
      const data = await fetchJson<{ responseData?: { translatedText?: string } }>(
        `https://api.mymemory.translated.net/get?${query}`,
        4500,
      );
      const parts = (data.responseData?.translatedText ?? "").split(/\s*@@@\s*/);
      if (parts.length !== group.values.length) return;
      group.indexes.forEach((index, offset) => {
        if (parts[offset]?.trim()) translated[index] = parts[offset].trim();
      });
    } catch {
      // Keep the English fallback when the translation service is unavailable.
    }
  }));
  return translated;
}

function chineseTranslation(sense: DictionarySense | undefined) {
  return sense?.translations?.find((item) =>
    item.language?.code?.toLowerCase().startsWith("zh"),
  )?.word;
}

async function enrichWord(candidate: { word: string; pos: string }, level: CefrLevel) {
  const encoded = encodeURIComponent(candidate.word);
  const dictionary = await fetchJson<DictionaryResponse>(
      `https://freedictionaryapi.com/api/v1/entries/en/${encoded}?translations=true`,
    ).catch(() => ({}) as DictionaryResponse);
  const entry = dictionary.entries?.find((item) => item.partOfSpeech === candidate.pos)
    ?? dictionary.entries?.[0];
  const senses = entry?.senses ?? [];
  const sense = senses.find((item) => item.examples?.length && !/obsolete|archaic/i.test(item.definition ?? ""))
    ?? senses.find((item) => !/obsolete|archaic/i.test(item.definition ?? ""))
    ?? senses[0];
  const example = sense?.examples?.[0]
    ?? `We discussed how to use ${candidate.word} effectively in this situation.`;
  const opposite = sense?.antonyms?.[0]
    ?? entry.antonyms?.[0]
    ?? `not ${candidate.word}`;
  const ipa = entry?.pronunciations?.find((item) => item.type === "ipa" && item.text)?.text
    ?? entry?.pronunciations?.find((item) => item.text)?.text
    ?? "";
  return {
    word: candidate.word,
    kk: ipa,
    zh: chineseTranslation(sense) ?? "",
    opposite,
    oppositeKk: "",
    oppositeZh: "",
    example,
    exampleZh: "",
    tag: `${level}・${entry?.partOfSpeech ?? candidate.pos}`,
    sourceUrl: dictionary.source?.url
      ?? `https://en.wiktionary.org/wiki/${encodeURIComponent(candidate.word)}`,
  };
}

async function fetchLevelCandidates(level: CefrLevel, date: string) {
  const sources = level.startsWith("C") ? cefrSources.advanced : cefrSources.foundation;
  let csv = "";
  for (const source of sources) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) continue;
      csv = await response.text();
      if (csv) break;
    } catch {
      // Try the mirror below.
    }
  }
  if (!csv) throw new Error("CEFR sources are temporarily unavailable");
  const unique = new Map<string, { word: string; pos: string }>();
  for (const row of csv.split(/\r?\n/).slice(1)) {
    if (!row.trim()) continue;
    const [headword, pos, cefr] = parseCsvRow(row);
    const word = headword?.trim().toLowerCase();
    if (cefr?.trim().toUpperCase() !== level) continue;
    if (!word || !/^[a-z][a-z'-]{2,24}$/.test(word)) continue;
    if (!/^(noun|verb|adjective|adverb)$/.test(pos?.trim())) continue;
    if (!unique.has(word)) unique.set(word, { word, pos: pos.trim() });
  }
  return seededShuffle([...unique.values()], `${date}-${level}`);
}

async function buildDailyWords(level: CefrLevel, date: string) {
  const candidates = await fetchLevelCandidates(level, date);
  const results = await Promise.all(candidates.slice(0, 10).map((candidate) => enrichWord(candidate, level)));
  if (results.length < 10) throw new Error("Online sources returned fewer than 10 usable words");
  const terms = results.flatMap((item) => [item.word, item.opposite]);
  const [termTranslations, exampleTranslations] = await Promise.all([
    translateMany(terms),
    translateMany(results.map((item) => item.example)),
  ]);
  results.forEach((item, index) => {
    item.zh ||= termTranslations[index * 2] || item.word;
    item.oppositeZh = termTranslations[index * 2 + 1] || item.opposite;
    item.exampleZh = exampleTranslations[index] || "例句翻譯暫時無法取得。";
  });
  return results;
}

function toClientWord(row: typeof dailyVocabulary.$inferSelect) {
  return {
    word: row.word,
    kk: row.kk,
    zh: row.zh,
    opposite: row.opposite,
    oppKk: row.oppositeKk,
    oppZh: row.oppositeZh,
    example: row.example,
    exampleZh: row.exampleZh,
    tag: row.tag,
    sourceUrl: row.sourceUrl,
  };
}

export async function GET(request: Request) {
  try {
    const requested = new URL(request.url).searchParams.get("level")?.toUpperCase() ?? "B1";
    if (!levels.includes(requested as CefrLevel)) {
      return Response.json({ error: "Invalid CEFR level." }, { status: 400 });
    }
    const level = requested as CefrLevel;
    const date = taipeiDateKey();
    let db: Awaited<ReturnType<typeof getDb>> | null = null;
    let cached: (typeof dailyVocabulary.$inferSelect)[] = [];
    try {
      db = await getDb();
      cached = await db.select().from(dailyVocabulary)
        .where(and(eq(dailyVocabulary.date, date), eq(dailyVocabulary.cefrLevel, level)))
        .orderBy(asc(dailyVocabulary.position));
    } catch (error) {
      console.error("Vocabulary cache unavailable; serving live data", error);
    }
    if (cached.length === 10) {
      return Response.json(
        { date, level, words: cached.map(toClientWord), source: "cache" },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const generated = await buildDailyWords(level, date);
    if (db) {
      try {
        await db.insert(dailyVocabulary).values(generated.map((word, position) => ({
          date,
          cefrLevel: level,
          position,
          word: word.word,
          kk: word.kk,
          zh: word.zh,
          opposite: word.opposite,
          oppositeKk: word.oppositeKk,
          oppositeZh: word.oppositeZh,
          example: word.example,
          exampleZh: word.exampleZh,
          tag: word.tag,
          sourceUrl: word.sourceUrl,
        }))).onConflictDoNothing();
      } catch (error) {
        console.error("Unable to cache daily vocabulary", error);
      }
    }
    return Response.json(
      {
        date,
        level,
        words: generated.map((word) => ({
          word: word.word,
          kk: word.kk,
          zh: word.zh,
          opposite: word.opposite,
          oppKk: word.oppositeKk,
          oppZh: word.oppositeZh,
          example: word.example,
          exampleZh: word.exampleZh,
          tag: word.tag,
          sourceUrl: word.sourceUrl,
        })),
        source: "online",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to load daily vocabulary", error);
    return Response.json(
      { error: "暫時無法從線上字典取得今日單字，請稍後再試。" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
