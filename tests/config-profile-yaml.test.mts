import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseConfigYaml, resolveConfigInput } from '../src/modules/config-profiles/config-profile-yaml';

test('YAML profile parses to the same object as the JSON it describes', () => {
    const parsed = parseConfigYaml(
        ['mihomo:', '  mode: rule', '  rules:', '    - MATCH,DIRECT', 'inbounds: []', ''].join('\n'),
    );
    assert.deepEqual(parsed, { mihomo: { mode: 'rule', rules: ['MATCH,DIRECT'] }, inbounds: [] });
});

test('merge keys and anchors resolve like the subscription templates', () => {
    const text = [
        'base: &base',
        '  mode: rule',
        '  log-level: warning',
        'mihomo:',
        '  <<: *base',
        '  log-level: info',
    ].join('\n');
    assert.deepEqual(parseConfigYaml(text).mihomo, { mode: 'rule', 'log-level': 'info' });
});

test('invalid YAML and non-mapping documents are rejected with a message', () => {
    assert.throws(() => parseConfigYaml('mihomo: [unclosed'), /Invalid YAML/);
    assert.throws(() => parseConfigYaml('- just\n- a list'), /top level must be a mapping/);
    assert.throws(() => parseConfigYaml(''), /Invalid YAML/);
});

test('YAML input wins and keeps its text; JSON input clears the stored YAML', () => {
    const fromYaml = resolveConfigInput(undefined, 'mihomo:\n  mode: rule\n');
    assert.deepEqual(fromYaml, {
        config: { mihomo: { mode: 'rule' } },
        configYaml: 'mihomo:\n  mode: rule\n',
    });

    const fromJson = resolveConfigInput({ inbounds: [] }, undefined);
    assert.deepEqual(fromJson, { config: { inbounds: [] }, configYaml: null });

    assert.equal(resolveConfigInput(undefined, undefined), null);
});
