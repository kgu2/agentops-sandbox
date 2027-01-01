// Run with: node --test .github/scripts/deploy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canonical, classify, conflicts, plan, safe, start } from './deploy.mjs';

const D = 'force-app/main/default/';
const run = (changes, files = {}, before = {}) =>
    plan(changes, (p) => files[p] ?? '', (p) => before[p] ?? null, {
        exists: (p) => Object.keys(files).some((f) => f === p || f.startsWith(p + '/')),
        all: () => Object.keys(files).filter((f) => f.endsWith('.cls')).map((f) => ({ name: f.split('/').pop().slice(0, -4), code: files[f] }))
    });

test('deploys any Salesforce file and whole component folders', () => {
    const r = run([
        { status: 'M', path: D + 'lwc/hello/hello.js' },
        { status: 'M', path: D + 'lwc/hello/hello.css' },
        { status: 'M', path: D + 'lwc/hello/__tests__/hello.test.js' },
        { status: 'M', path: D + 'flexipages/Account_Page.flexipage-meta.xml' },
        { status: 'A', path: D + 'layouts/Account-Account Layout.layout-meta.xml' },
        { status: 'M', path: 'docs/a.md' }
    ]);
    assert.deepEqual(r.sources, [D + 'flexipages/Account_Page.flexipage-meta.xml', D + 'layouts/Account-Account Layout.layout-meta.xml', D + 'lwc/hello']);
    assert.deepEqual(r.skipped, []);
});

test('names access settings, deletions and unsafe names instead of deploying them', () => {
    const r = run(
        [
            { status: 'M', path: D + 'permissionsets/A.permissionset-meta.xml' },
            { status: 'M', path: D + 'profiles/Admin.profile-meta.xml' },
            { status: 'D', path: D + 'flexipages/Old.flexipage-meta.xml' },
            { status: 'D', path: D + 'lwc/gone/gone.js' },
            { status: 'D', path: D + 'lwc/kept/old.css' },
            { status: 'A', path: D + 'classes/$(id).cls' },
            { status: 'M', path: D + 'objects/A__c/A__c.object-meta.xml' }
        ],
        { [D + 'lwc/kept/kept.js']: 'x', [D + 'objects/A__c/A__c.object-meta.xml']: '<sharingModel>ReadWrite</sharingModel>' },
        { [D + 'objects/A__c/A__c.object-meta.xml']: '<sharingModel>Private</sharingModel>' }
    );
    assert.deepEqual(r.sources, [D + 'lwc/kept']);
    assert.equal(r.skipped.length, 6);
    assert.ok(!r.skipped.join().includes('$('));
    assert.equal(safe('force-app/../secret'), false);
    assert.equal(classify('force-app/main/default/namedCredentials/A.namedCredential-meta.xml').source, undefined);
});

test('Apex needs a test', () => {
    const files = {
        [D + 'classes/A.cls']: 'public class A {}',
        [D + 'classes/ATest.cls']: '@IsTest class ATest { A a; }',
        [D + 'classes/B.cls']: 'public class B {}',
        [D + 'triggers/T.trigger']: 'trigger T on Account (before insert) {}'
    };
    assert.deepEqual(run([{ status: 'M', path: D + 'classes/A.cls' }], files).tests, ['ATest']);
    assert.deepEqual(run([{ status: 'M', path: D + 'classes/B.cls-meta.xml' }], files).untested, ['B']);
    assert.deepEqual(run([{ status: 'M', path: D + 'triggers/T.trigger' }], files).untested, ['T']);
});

test('compares XML by structure', () => {
    const a = '<?xml version="1.0"?>\n<P xmlns="x">\n  <i><n>1</n><v>a &amp; b</v></i>\n  <i><n>2</n></i>\n</P>\n';
    const b = '<P>\r\n<i><n>2</n></i><i><v>a &amp; b</v><n>1</n></i></P>';
    assert.equal(canonical('a.xml', a), canonical('a.xml', b));
    assert.notEqual(canonical('a.xml', a), canonical('a.xml', b.replace('<n>2', '<n>3')));
    assert.notEqual(canonical('a.xml', '<P><a></b></a></P>'), canonical('a.xml', '<P><a></a></P>'));
});

test('stops only when a Salesforce change is not on GitHub', () => {
    const check = (org, history, at, windows = []) => conflicts(['f.js'], () => org, () => history, () => at, windows).length;
    assert.equal(check(null, ['new'], null), 0);
    assert.equal(check('old', ['new', 'old'], 5000), 0);
    assert.equal(check('edited', ['new', 'old'], 5000), 1);
    assert.equal(check('defaults added', ['new', 'old'], 5000, [{ start: 4000, end: 6000 }]), 0);
    assert.equal(check('already there', ['new'], 5000, [{ start: 4000, end: 6000 }]), 1);
});

test('starts at the last successful deployment that is part of this commit', () => {
    const contains = (commit) => ['good', 'previous'].includes(commit);
    assert.equal(start('good', 'previous', contains), 'good');
    // An old run that is started again must not go back to a newer deployment.
    assert.equal(start('newer', 'previous', contains), 'previous');
    assert.equal(start('', 'previous', contains), 'previous');
    assert.equal(start(undefined, '0000', contains), 'HEAD^');
});
