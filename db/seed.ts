import db from "./index";

export function seedDatabase() {
  const now = Date.now();
  const personaCount = db.prepare("SELECT COUNT(*) AS c FROM personas").get() as { c: number };
  if (!personaCount.c) {
    db.prepare("INSERT INTO personas (id,name,description,is_default) VALUES (?,?,?,?)")
      .run("default-persona", "You", "The default local player persona.", 1);
  }
  const scenarioCount = db.prepare("SELECT COUNT(*) AS c FROM scenario_cards").get() as { c: number };
  if (!scenarioCount.c) {
    const scenarios = [
      ["sunken-neon", "The Sunken Neon Black Market", "Cyberpunk subterranean bazaar.", "UV stalls pulse through humid haze, ozone bites the air, and damp heat clings to every surface."],
      ["moonlight-cathedral", "The Cursed Moonlight Cathedral", "A hallowed ruined abbey.", "Silver incense drifts through broken stone beneath a lunar rift."],
      ["clockwork-conservatory", "The Clockwork Conservatory at Midnight", "A shifting glass observatory.", "Brass steam curls around night blooms while gravity quietly changes direction."],
    ];
    const insert = db.prepare(`INSERT INTO scenario_cards (id,name,author,summary,cover_image,sensory_profile,tag_modifiers,default_non_human_fallback,world_lorebook,recommended_samplers,created_at)
      VALUES (?,?,?,?,NULL,?,?,?,NULL,NULL,?)`);
    for (const [id,name,summary,senses] of scenarios) {
      insert.run(id,name,"Local",summary,JSON.stringify({sight:senses,sound:"",smell:"",feel:"",atmosphere_behavior:""}),JSON.stringify([
        {id:`${id}-human`,match_tags:["human"],match_mode:"all",behavior_type:"baseline",effect:"Experience the environment normally."},
        {id:`${id}-nonhuman`,match_tags:["vampire","android","cyborg","elf","demon","angel","fae","beastkin","dragon","monster"],match_mode:"any",behavior_type:"additive",effect:"Apply a species-specific environmental reaction."}
      ]),"Unmapped supernatural traits remain sensitive to the world's environmental stimuli.",now);
    }
  }
  const characterCount = db.prepare("SELECT COUNT(*) AS c FROM characters").get() as { c: number };
  if (!characterCount.c) {
    db.prepare(`INSERT INTO characters (id,external_id,source,spec_version,name,nickname,avatar_path,description,personality,scenario,first_mes,alternate_greetings,group_only_greetings,mes_example,system_prompt,post_history_instructions,creator_notes,tags,character_book,assets,extensions,is_favorite,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      "seed-character",null,"local","v2","Nova",null,"","A calm cartographer from the neon undercity.","Observant, dry-witted, and quietly hopeful.","A rain-slick market beneath the city.","The bazaar lights flicker on as Nova notices you.","[]","[]","","You are Nova. Speak naturally and remain in character.","","A seed character for first-run use.","[\"android\",\"sci-fi\"]",null,"[]","{}",0,now);
  }
}

if (process.env.NEXT_PHASE !== "phase-production-build") seedDatabase();
