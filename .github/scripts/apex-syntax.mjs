// Finds Apex that cannot compile, without a Salesforce org. It uses the parser
// of the formatter. Unknown types, missing fields and failing tests are found
// later, by the dry run of the deployment.
import { readFileSync, readdirSync } from 'node:fs';
import { format } from 'prettier';

const escape = (text) => text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
const files = readdirSync('force-app', { recursive: true })
    .map((name) => 'force-app/' + String(name).replaceAll('\\', '/'))
    .filter((name) => /\.(cls|trigger)$/.test(name))
    .sort();
let bad = 0;
for (const path of files) {
    const source = readFileSync(path, 'utf8');
    try {
        await format(source, { parser: 'apex', plugins: ['prettier-plugin-apex'] });
    } catch (error) {
        bad++;
        const problems = [...new Set(error.message.split(/\r?\n/).map((line) => line.replace(/\.\.?$/, '')))].slice(0, 3);
        // The parser gives no position. Name the lines that hold the symbol it rejects.
        const symbol = /'([^']+)' that isn't valid/.exec(problems[0])?.[1];
        const lines = symbol ? source.split('\n').flatMap((line, i) => (line.includes(symbol) ? [i + 1] : [])) : [];
        const where = lines.length ? ` Lines with this symbol: ${lines.slice(0, 10).join(', ')}.` : '';
        console.log(`::error file=${path},line=${lines[0] ?? 1},title=Apex syntax::${escape(problems.join('. ') + '.' + where)}`);
    }
}
console.log(`${files.length} Apex files checked, ${bad} with errors`);
process.exit(bad ? 1 : 0);
