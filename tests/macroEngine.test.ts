import test from "node:test";
import assert from "node:assert/strict";
import { expandMacros } from "../lib/macroEngine";

test("expands macros and preserves escaped literals",()=>{
 assert.equal(expandMacros(String.raw`\{{char}} {{char}}`,{char:"Nova"}),"{{char}} Nova");
});
