import { compute } from './lib/plan.mjs';
import { examples, config, encodePlan } from './lib/examples.mjs';

// Only include validated calculator fields. Never serialize the user's entire
// input object into a link, even if a calling program provides extra metadata.
function editLink(task, input) {
  const data = Object.fromEntries(config[task].map(([key]) => [key, input[key]]));
  if (task === 'plan') {
    data.groups = input.groups.map(({ count, mbps, hours }) => ({ count, mbps, hours }));
  }
  return 'https://footagespan.pages.dev' + encodePlan(task, data);
}

try {
  const [task, ...args] = process.argv.slice(2);
  if (!Object.hasOwn(compute, task)) throw new Error('Choose plan, upgrade, budget, bitrate, motion, retention or raid.');
  const link = args.includes('--link');
  const demo = args.includes('--example');
  const values = args.filter(arg => arg !== '--link' && arg !== '--example');
  if (values.length > 1 || (demo && values.length) || values[0]?.startsWith('--')) {
    throw new Error('Use one JSON argument or --example. Add --link for an editable URL.');
  }
  let [payload] = values;
  if (!demo && payload === undefined) {
    process.stdin.setEncoding('utf8');
    payload = '';
    for await (const part of process.stdin) payload += part;
  }
  const input = demo ? examples[task] : JSON.parse(payload);
  const result = compute[task](input);
  const output = link ? { editUrl: editLink(task, input), ...result } : result;
  console.log(JSON.stringify(output, null, 2));
} catch (e) {
  console.error(e instanceof SyntaxError ? 'Invalid JSON input.' : e.message);
  process.exitCode = 1;
}
