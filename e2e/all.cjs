// Draait de drie e2e-suites tegelijk en toont alleen wat misgaat, plus het totaal.
const { spawn } = require('node:child_process');
const path = require('node:path');
let good = 0;
for (const name of ['play', 'parent', 'layout']) {
  const child = spawn(process.execPath, [path.join(__dirname, `${name}.cjs`)]);
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (out += d));
  child.on('close', (code) => {
    const lines = out.trimEnd().split('\n');
    good += lines.filter((l) => l.startsWith('✅')).length;
    console.log(`${code ? '❌' : '✅'} ${name}`);
    if (code) { process.exitCode = 1; console.log(lines.filter((l) => !l.startsWith('✅')).join('\n')); }
  });
}
process.on('exit', () => console.log(`${good} controles geslaagd`));
