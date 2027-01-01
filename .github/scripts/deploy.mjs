// Decides what a merge deploys to Salesforce, and stops if that would overwrite
// a change that exists only in Salesforce. Used by salesforce-deploy.yml.
//   node deploy.mjs plan             writes the file list and tests to GITHUB_OUTPUT
//   node deploy.mjs compare <copy>   compares the retrieved org copy with Git history
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'force-app/';
const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] });

// Access and security settings are never deployed automatically.
const ACCESS = new Set(
    `permissionsets permissionsetgroups mutingpermissionsets profiles profilePasswordPolicies
    profileSessionSettings roles groups queues sharingRules sharingSets sharingReasons territory2Models
    connectedApps externalClientApps extlClntAppOauthSettings extlClntAppGlobalOauthSets
    extlClntAppOauthPolicies extlClntAppPolicies namedCredentials externalCredentials authproviders
    samlssoconfigs certs remoteSiteSettings cspTrustedSites corsWhitelistOrigins trustedOrigins
    delegateGroups customPermissions networks sites communities settings installedPackages
    transactionSecurityPolicies userAccessPolicies restrictionRules scopingRules`.split(/\s+/)
);
const BUNDLE = /^(.*\/(?:lwc|aura|experiences|genAiPlannerBundles)\/[^/]+)\//;

// Paths become command arguments and log lines, so allow only plain names.
export const safe = (path) => /^force-app\/[A-Za-z0-9_][A-Za-z0-9_ .,()&%/-]*$/.test(path) && !path.includes('..');

export function classify(path) {
    if (!path.startsWith(ROOT)) return { skip: null };
    if (/\/__tests__\/|(^|\/)(jsconfig\.json|\.eslintrc\.json|\.forceignore)$|\.md$/.test(path)) return { skip: null };
    if (!safe(path)) return { skip: 'its name has unsupported characters' };
    if (path.split('/').some((part) => ACCESS.has(part))) return { skip: 'access and security settings are not automatic' };
    const bundle = BUNDLE.exec(path);
    return { source: bundle ? bundle[1] : path };
}

const sharing = (xml) => (xml.match(/<(?:externalS|s)haringModel>[^<]*/g) || []).sort().join();
const isTest = (code) => /@istest\b/i.test(code);
const word = (name) => new RegExp(`\\b${name.replace(/[^A-Za-z0-9_]/g, '')}\\b`, 'i');

// changes: [{ status, path }]. read(path) is the merged text, before(path) the earlier one or null.
export function plan(changes, read, before, classes) {
    const sources = new Set(), skipped = [], tests = new Set(), untested = [];
    for (const { status, path } of changes) {
        const { source, skip } = classify(path);
        if (skip) skipped.push(`${safe(path) ? path : 'A file'}: ${skip}`);
        if (!source) continue;
        if (status === 'D') {
            // A file removed from a component that still exists is part of its update.
            if (source !== path && classes.exists(source)) sources.add(source);
            else skipped.push(`${path}: nothing is deleted from Salesforce automatically`);
            continue;
        }
        if (path.endsWith('.object-meta.xml') && before(path) !== null && sharing(before(path)) !== sharing(read(path))) {
            skipped.push(`${path}: it changes who can see records`);
            continue;
        }
        sources.add(source);
        const apex = /\/([A-Za-z0-9_]+)\.(cls|trigger)(-meta\.xml)?$/.exec(path);
        if (!apex) continue;
        const code = read(path.replace(/-meta\.xml$/, ''));
        if (isTest(code)) {
            tests.add(apex[1]);
            continue;
        }
        const target = apex[2] === 'trigger' ? /\btrigger\s+\w+\s+on\s+(\w+)/i.exec(code)?.[1] : apex[1];
        const found = classes.all().filter((c) => isTest(c.code) && target && word(target).test(c.code));
        if (found.length) found.forEach((c) => tests.add(c.name));
        else untested.push(apex[1]);
    }
    return { sources: [...sources].sort(), skipped, tests: [...tests].sort(), untested };
}

// Salesforce reorders and reformats XML, so compare its structure instead of its text.
export function canonical(path, text) {
    const plain = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimEnd();
    if (!path.endsWith('.xml')) return plain;
    const stack = [{ name: '', text: '', children: [] }];
    for (const [, close, name, self, value] of plain.replace(/<\?[^]*?\?>|<!--[^]*?-->/g, '').matchAll(/<(\/?)([\w:.-]+)[^>]*?(\/?)>|([^<]+)/g)) {
        const top = stack[stack.length - 1];
        if (value !== undefined) top.text += value;
        else if (close) {
            if (stack.length < 2 || top.name !== name) return plain;
            stack.pop();
            const own = top.children.length ? '' : top.text.trim();
            stack[stack.length - 1].children.push(`<${name}>${own}${top.children.sort().join('')}</${name}>`);
        } else if (self) top.children.push(`<${name}></${name}>`);
        else stack.push({ name, text: '', children: [] });
    }
    return stack.length === 1 ? stack[0].children.join('') : plain;
}

function versions(path) {
    const commits = git('log', '--format=%H', '--', path).split('\n').filter(Boolean);
    return commits.flatMap((commit) => {
        try {
            return [canonical(path, git('show', `${commit}:${path}`))];
        } catch {
            return [];
        }
    });
}

// deployments: [{ start, end }] in ms. changed(path): time of the last change in Salesforce, or null.
export function conflicts(files, readOrg, history, changed, deployments) {
    return files.filter((path) => {
        const org = readOrg(path);
        if (org === null) return false;
        const known = history(path);
        if (known.includes(canonical(path, org))) return false;
        // Salesforce can add default values. That is no conflict if a deployment made the last change.
        const at = changed(path);
        return !(known.length > 1 && at && deployments.some((d) => at >= d.start - 1000 && at <= d.end + 1000));
    });
}

const walk = (path) =>
    existsSync(path) && !/\.[^/\\]+$/.test(path)
        ? readdirSync(path, { recursive: true, withFileTypes: true })
              .filter((f) => f.isFile())
              .map((f) => join(f.parentPath, f.name).split(sep).join('/'))
        : [path];

// A failed deployment leaves its files out of Salesforce. Starting at the last
// successful one sends them together with the correction.
export function start(last, before, contains) {
    return [last, before].find((commit) => commit && contains(commit)) ?? 'HEAD^';
}

function runPlan() {
    const { LAST, BEFORE, REQUESTED, GITHUB_OUTPUT } = process.env;
    const base = start(LAST, BEFORE, (commit) => {
        try {
            git('merge-base', '--is-ancestor', commit, 'HEAD');
            return true;
        } catch {
            return false;
        }
    });
    const changes = REQUESTED
        ? walk(REQUESTED).map((path) => ({ status: 'M', path }))
        : git('diff', '--no-renames', '--name-status', '-z', base, 'HEAD', '--', ROOT)
              .split('\0')
              .slice(0, -1)
              .reduce((all, item, i) => (i % 2 ? (all[all.length - 1].path = item) : all.push({ status: item }), all), []);
    if (REQUESTED && (!safe(REQUESTED) || !existsSync(REQUESTED))) throw new Error('Enter a path inside force-app that exists on main.');
    const before = (path) => {
        try {
            return git('show', `${base}:${path}`);
        } catch {
            return null;
        }
    };
    const all = git('ls-files', '-z', '--', ROOT).split('\0').filter((f) => f.endsWith('.cls'));
    const result = plan(changes, (path) => readFileSync(path, 'utf8'), before, {
        exists: existsSync,
        all: () => all.map((f) => ({ name: f.split('/').pop().slice(0, -4), code: readFileSync(f, 'utf8') }))
    });
    console.log(`To deploy: ${result.sources.join(', ') || 'nothing'}`);
    for (const line of result.skipped) console.log(`::warning title=Not deployed::${line}`);
    if (result.untested.length) throw new Error(`Apex needs a test. No test was found for ${result.untested.join(', ')}.`);
    appendFileSync(
        GITHUB_OUTPUT,
        `sources=${JSON.stringify(result.sources)}\ntests=${JSON.stringify(result.tests)}\nskipped=${JSON.stringify(result.skipped)}\n`
    );
}

function runCompare(copy) {
    const retrieved = JSON.parse(readFileSync(join(copy, 'retrieve.json'), 'utf8')).result;
    if (retrieved?.success !== true) throw new Error('Salesforce could not be compared with GitHub.');
    const deployments = JSON.parse(readFileSync(join(copy, 'deployments.json'), 'utf8')).result.records.map((d) => ({
        start: Date.parse(d.StartDate),
        end: Date.parse(d.CompletedDate)
    }));
    const inOrg = (retrieved.files || []).filter((f) => f.state !== 'Failed' && f.filePath);
    const names = new Map(inOrg.map((f) => [f.filePath.split(sep).join('/').replace(/^.*?(force-app\/)/, '$1'), f.fullName]));
    const times = (retrieved.fileProperties || []).map((f) => ({ name: f.fullName, at: Date.parse(f.lastModifiedDate) }));
    const files = [...names.keys()].filter((f) => classify(f).source);
    const found = conflicts(
        files,
        (path) => (existsSync(join(copy, path)) ? readFileSync(join(copy, path), 'utf8') : null),
        versions,
        (path) => {
            const name = names.get(path);
            const at = times.filter((t) => t.name === name || t.name.startsWith(`${name}/`)).map((t) => t.at);
            return at.length ? Math.max(...at) : null;
        },
        deployments
    );
    if (found.length) {
        for (const path of found) console.log(`::error title=Changed in Salesforce::${path} was changed in Salesforce and that change is not on GitHub.`);
        throw new Error('Nothing was deployed. Add the Salesforce change to GitHub, or run this workflow by hand with "overwrite".');
    }
    console.log(`Checked ${files.length} files. No change in Salesforce would be lost.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
    try {
        if (process.argv[2] === 'compare') runCompare(process.argv[3]);
        else runPlan();
    } catch (e) {
        console.log(`::error::${e.message.split('\n')[0]}`);
        process.exitCode = 1;
    }
}
