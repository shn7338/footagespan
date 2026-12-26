import { compute } from './lib/plan.mjs';
try {
  const [task, json] = process.argv.slice(2);
  if (!Object.hasOwn(compute,task)) throw new Error("Choose plan, upgrade, budget, bitrate or motion.");
  let payload=json;
  if (!payload) {
    process.stdin.setEncoding('utf8');
    payload='';
    for await (const part of process.stdin) payload+=part;
  }
  console.log(JSON.stringify(compute[task](JSON.parse(payload)), null, 2));
} catch (e) {
  console.error(e.message);
  process.exitCode=1;
}

