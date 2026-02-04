// buildRules.js
import { indexes } from "./indexes.js";
import fs from "fs";

const rules = {
  rules: {},
};

for (const [path, rule] of Object.entries(indexes)) {
  rules.rules[path] = rule;
}

fs.writeFileSync("database.rules.json", JSON.stringify(rules, null, 2));
console.log("✅ Firebase rules.json generated!");
