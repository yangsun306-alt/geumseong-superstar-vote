// Run: node scripts/generate-codes.mjs 100
// Creates private CSV codes for distribution and SQL containing only their hashes.
import { createHash, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const count = Number(process.argv[2] || 0);
if (!Number.isInteger(count) || count < 1 || count > 5000) {
  console.error("사용법: node scripts/generate-codes.mjs 발급할인원수 (1~5000)");
  process.exit(1);
}
const rows = [];
const inserts = [];
for (let i = 0; i < count; i++) {
  const raw = randomBytes(5).toString("hex").toUpperCase();
  const code = `GS-${raw.slice(0,5)}-${raw.slice(5)}`;
  const hash = createHash("sha256").update(code).digest("hex");
  rows.push(`"${i + 1}","${code}"`);
  inserts.push(`('${hash}')`);
}
writeFileSync("voter-codes-private.csv", ["번호,개인별투표코드", ...rows].join("\n"), { flag: "w" });
writeFileSync("insert-codes.sql",
  "insert into public.vote_codes(code_hash) values\n" + inserts.join(",\n") + ";\n",
  { flag: "w" });
console.log(`${count}개의 코드 생성 완료. CSV는 비공개로 배부하고 insert-codes.sql을 Supabase SQL Editor에서 실행하세요.`);