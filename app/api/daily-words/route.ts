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
  foundation: "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv",
  advanced: "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv",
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

async function fetchJson<T>(url: string, timeout = 9000): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`Online source returned ${response.status}`);
  return response.json() as Promise<T>;
}

async function translateBundle(word: string, opposite: string, example: string) {
  const query = new URLSearchParams({
    q: `${word} ||| ${opposite} ||| ${example}`,
    langpair: "en|zh-TW",
  });
  const data = await fetchJson<{ responseData?: { translatedText?: string } }>(
    `https://api.mymemory.translated.net/get?${query}`,
  );
  const parts = (data.responseData?.translatedText ?? "").split(/\s*\|\|\|\s*/);
  return {
    wordZh: parts[0] || word,
    oppositeZh: parts[1] || opposite,
    exampleZh: parts[2] || "例句翻譯暫時無法取得。",
  };
}

function chineseTranslation(sense: DictionarySense | undefined) {
  return sense?.translations?.find((item) =>
    item.language?.code?.toLowerCase().startsWith("zh"),
  )?.word;
}

async function enrichWord(candidate: { word: string; pos: string }, level: CefrLevel) {
  const encoded = encodeURIComponent(candidate.word);
  const [dictionary, related] = await Promise.all([
    fetchJson<DictionaryResponse>(
      `https://freedictionaryapi.com/api/v1/entries/en/${encoded}?translations=true`,
    ),
    fetchJson<{ word?: string }[]>(
      `https://api.datamuse.com/words?rel_ant=${encoded}&max=3`,
    ).catch(() => []),
  ]);
  const entry = dictionary.entries?.find((item) => item.partOfSpeech === candidate.pos)
    ?? dictionary.entries?.[0];
  if (!entry) throw new Error("No dictionary entry");
  const senses = entry.senses ?? [];
  const sense = senses.find((item) => item.examples?.length && !/obsolete|archaic/i.test(item.definition ?? ""))
    ?? senses.find((item) => !/obsolete|archaic/i.test(item.definition ?? ""))
    ?? senses[0];
  const example = sense?.examples?.[0]
    ?? `We discussed how to use ${candidate.word} effectively in this situation.`;
  const opposite = related.find((item) => item.word && /^[a-z][a-z -]*$/i.test(item.word))?.word
    ?? sense?.antonyms?.[0]
    ?? entry.antonyms?.[0]
    ?? `not ${candidate.word}`;
  const translation = await translateBundle(candidate.word, opposite, example);
  const ipa = entry.pronunciations?.find((item) => item.type === "ipa" && item.text)?.text
    ?? entry.pronunciations?.find((item) => item.text)?.text
    ?? "";
  return {
    word: candidate.word,
    kk: ipa,
    zh: chineseTranslation(sense) ?? translation.wordZh,
    opposite,
    oppositeKk: "",
    oppositeZh: translation.oppositeZh,
    example,
    exampleZh: translation.exampleZh,
    tag: `${level}・${entry.partOfSpeech ?? candidate.pos}`,
    sourceUrl: dictionary.source?.url
      ?? `https://en.wiktionary.org/wiki/${encodeURIComponent(candidate.word)}`,
  };
}

async function fetchLevelCandidates(level: CefrLevel, date: string) {
  const source = level.startsWith("C") ? cefrSources.advanced : cefrSources.foundation;
  const response = await fetch(source, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`CEFR source returned ${response.status}`);
  const csv = await response.text();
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
  const results: Awaited<ReturnType<typeof enrichWord>>[] = [];
  for (let offset = 0; offset < candidates.length && results.length < 10; offset += 12) {
    const batch = candidates.slice(offset, offset + 12);
    const enriched = await Promise.allSettled(batch.map((candidate) => enrichWord(candidate, level)));
    for (const result of enriched) {
      if (result.status === "fulfilled") results.push(result.value);
      if (results.length === 10) break;
    }
  }
  if (results.length < 10) throw new Error("Online sources returned fewer than 10 usable words");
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
    const db = await getDb();
    const cached = await db.select().from(dailyVocabulary)
      .where(and(eq(dailyVocabulary.date, date), eq(dailyVocabulary.cefrLevel, level)))
      .orderBy(asc(dailyVocabulary.position));
    if (cached.length === 10) {
      return Response.json(
        { date, level, words: cached.map(toClientWord), source: "cache" },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const generated = await buildDailyWords(level, date);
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
    const stored = await db.select().from(dailyVocabulary)
      .where(and(eq(dailyVocabulary.date, date), eq(dailyVocabulary.cefrLevel, level)))
      .orderBy(asc(dailyVocabulary.position));
    return Response.json(
      { date, level, words: stored.map(toClientWord), source: "online" },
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
