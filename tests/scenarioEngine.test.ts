import test from "node:test";
import assert from "node:assert/strict";
import { resolveScenario } from "../lib/scenarioEngine";

const card={id:"x",name:"X",sensory_profile:{},default_non_human_fallback:"React to stimuli.",tag_modifiers:[{id:"h",match_tags:["human"],match_mode:"all" as const,behavior_type:"baseline" as const,effect:"normal"}]};
test("human baseline and non-human fallback",()=>{
 assert.equal(resolveScenario(card,["human"],["human"],["vampire"]).humanBaseline,true);
 const vampire=resolveScenario(card,["vampire"],["human"],["vampire"]);
 assert.equal(vampire.fallbackApplied,true);
});
