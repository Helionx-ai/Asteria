import fs from "node:fs";
import path from "node:path";

type BetterSqlite3Database = InstanceType<typeof import("better-sqlite3")>;
type BetterSqlite3Constructor = typeof import("better-sqlite3");
let DatabaseConstructor: BetterSqlite3Constructor | undefined;
let database: BetterSqlite3Database | undefined;

function getDatabase(): BetterSqlite3Database {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return new Proxy({} as BetterSqlite3Database, {
      get(_target, property) {
        if (property === "prepare") {
          return () => ({
            all: () => [],
            get: () => undefined,
            run: () => ({changes: 0, lastInsertRowid: 0}),
            pluck: () => ({get: () => undefined}),
          });
        }
        return undefined;
      },
    });
  }
  if (database) return database;

  if (!DatabaseConstructor) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    DatabaseConstructor = require("better-sqlite3");
  }
  const SqliteDatabase = DatabaseConstructor;
  if (!SqliteDatabase) throw new Error("SQLite driver unavailable");

  const databaseUrl = process.env.DATABASE_URL || "./data/local.db";
  const databasePath = path.isAbsolute(databaseUrl)
    ? databaseUrl
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), databaseUrl);
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const configuredMediaRoot = process.env.MEDIA_ROOT;
  const mediaRoot = configuredMediaRoot
    ? (path.isAbsolute(configuredMediaRoot) ? configuredMediaRoot : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configuredMediaRoot))
    : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "media");
  for (const dir of [path.dirname(databasePath), mediaRoot, path.join(mediaRoot, "avatars"), path.join(mediaRoot, "cards"), path.join(mediaRoot, "scenarios")]) {
    fs.mkdirSync(dir,{recursive:true});
  }

  const openedDatabase = new SqliteDatabase(databasePath);
  database = openedDatabase;
  openedDatabase.pragma("journal_mode = WAL");
  openedDatabase.pragma("foreign_keys = ON");
  openedDatabase.pragma("busy_timeout = 5000");

  openedDatabase.exec(`
CREATE TABLE IF NOT EXISTS personas (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar_path TEXT, description TEXT NOT NULL DEFAULT '',
  is_default INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS scenario_cards (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, author TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '',
  cover_image TEXT, sensory_profile TEXT NOT NULL DEFAULT '{}', tag_modifiers TEXT NOT NULL DEFAULT '[]',
  default_non_human_fallback TEXT NOT NULL DEFAULT '', world_lorebook TEXT, recommended_samplers TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY, external_id TEXT, source TEXT NOT NULL DEFAULT 'local',
  spec_version TEXT NOT NULL DEFAULT 'v2', name TEXT NOT NULL, nickname TEXT,
  avatar_path TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', personality TEXT NOT NULL DEFAULT '',
  scenario TEXT NOT NULL DEFAULT '', first_mes TEXT NOT NULL DEFAULT '', alternate_greetings TEXT NOT NULL DEFAULT '[]',
  group_only_greetings TEXT NOT NULL DEFAULT '[]', mes_example TEXT NOT NULL DEFAULT '', system_prompt TEXT NOT NULL DEFAULT '',
  post_history_instructions TEXT NOT NULL DEFAULT '', creator_notes TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '[]',
  character_book TEXT, assets TEXT NOT NULL DEFAULT '[]', extensions TEXT NOT NULL DEFAULT '{}',
  is_favorite INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS characters_external_source ON characters(external_id, source);
CREATE TABLE IF NOT EXISTS lorebooks (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  scan_depth INTEGER NOT NULL DEFAULT 4, token_budget INTEGER NOT NULL DEFAULT 1024,
  entries TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS chats (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, is_group INTEGER NOT NULL DEFAULT 0,
  character_ids TEXT NOT NULL DEFAULT '[]', group_mode TEXT NOT NULL DEFAULT 'round_robin',
  scenario_card_id TEXT, persona_id TEXT NOT NULL, active_lorebook_ids TEXT NOT NULL DEFAULT '[]',
  authors_note TEXT NOT NULL DEFAULT '', authors_note_depth INTEGER NOT NULL DEFAULT 2,
  sampler_settings TEXT NOT NULL DEFAULT '{}', model_override TEXT,
  updated_at INTEGER NOT NULL, created_at INTEGER NOT NULL,
  FOREIGN KEY(scenario_card_id) REFERENCES scenario_cards(id) ON DELETE SET NULL,
  FOREIGN KEY(persona_id) REFERENCES personas(id)
);
CREATE INDEX IF NOT EXISTS chats_updated_at ON chats(updated_at);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, role TEXT NOT NULL,
  character_id TEXT, swipes TEXT NOT NULL DEFAULT '[]', active_swipe_index INTEGER NOT NULL DEFAULT 0,
  active_scenario_snapshot TEXT, created_at INTEGER NOT NULL,
  FOREIGN KEY(chat_id) REFERENCES chats(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS messages_chat_id ON messages(chat_id);
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY, value_json TEXT NOT NULL, updated_at INTEGER NOT NULL
);
`);

const personaCount = (openedDatabase.prepare("SELECT COUNT(*) AS c FROM personas").get() as {c:number}).c;
if (!personaCount) openedDatabase.prepare("INSERT INTO personas (id,name,description,is_default) VALUES (?,?,?,?)")
  .run("default-persona","You","The default local player persona.",1);
const scenarioCount = (openedDatabase.prepare("SELECT COUNT(*) AS c FROM scenario_cards").get() as {c:number}).c;
if (!scenarioCount) {
  const now=Date.now();
  const insert=openedDatabase.prepare(`INSERT INTO scenario_cards (id,name,author,summary,cover_image,sensory_profile,tag_modifiers,default_non_human_fallback,world_lorebook,recommended_samplers,created_at) VALUES (?,?,?,?,NULL,?,?,?,NULL,NULL,?)`);
  for (const [id,name,summary,senses] of [
    ["sunken-neon","The Sunken Neon Black Market","Cyberpunk subterranean bazaar.","UV stalls pulse through humid haze, ozone bites the air, and damp heat clings to every surface."],
    ["moonlight-cathedral","The Cursed Moonlight Cathedral","A hallowed ruined abbey.","Silver incense drifts through broken stone beneath a lunar rift."],
    ["clockwork-conservatory","The Clockwork Conservatory at Midnight","A shifting glass observatory.","Brass steam curls around night blooms while gravity quietly changes direction."],
  ]) insert.run(id,name,"Local",summary,JSON.stringify({sight:senses,sound:"",smell:"",feel:"",atmosphere_behavior:""}),JSON.stringify([]),"Unmapped supernatural traits remain sensitive to the world's environmental stimuli.",now);
}
const characterCount=(openedDatabase.prepare("SELECT COUNT(*) AS c FROM characters").get() as {c:number}).c;
if (!characterCount) openedDatabase.prepare(`INSERT INTO characters (id,source,spec_version,name,nickname,avatar_path,description,personality,scenario,first_mes,alternate_greetings,group_only_greetings,mes_example,system_prompt,post_history_instructions,creator_notes,tags,character_book,assets,extensions,is_favorite,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
  .run("seed-character","local","v2","Nova",null,"","A calm cartographer from the neon undercity.","Observant, dry-witted, and quietly hopeful.","A rain-slick market beneath the city.","The bazaar lights flicker on as Nova notices you.","[]","[]","","You are Nova. Speak naturally and remain in character.","","A seed character for first-run use.","[\"android\",\"sci-fi\"]",null,"[]","{}",0,Date.now());

  return openedDatabase;
}

const dbProxy = new Proxy({} as BetterSqlite3Database, {
  get(_target, property) {
    const db = getDatabase();
    const value = Reflect.get(db, property, db);
    return typeof value === "function" ? value.bind(db) : value;
  },
});

export default dbProxy;
