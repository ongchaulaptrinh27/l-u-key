// generate-keys.js
const fs = require("fs");
const crypto = require("crypto");

const keys = [];
for (let i = 0; i < 100; i++) {
  keys.push({
    key: crypto.randomBytes(16).toString("hex"),
    oneTime: Math.random() < 0.2 // 20% one-time keys
  });
}

fs.writeFileSync("keys.json", JSON.stringify(keys, null, 2), "utf8");
console.log("✅ Created 100 keys in keys.json");
