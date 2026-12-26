import { load } from 'js-yaml';

// Relative import: this module is also loaded by plain Node in unit tests.
import { YAML_MERGE_SCHEMA } from '../../common/utils/yaml-merge-schema.util';

// Parses a profile written as YAML with the same parser and merge-key rules the
// subscription templates use, so anchors and `<<:` merges behave the same way.
export function parseConfigYaml(text: string): Record<string, unknown> {
    let parsed: unknown;
    try {
        parsed = load(text, {
            schema: YAML_MERGE_SCHEMA,
            maxAliases: -1,
            maxTotalMergeKeys: -1,
        });
    } catch (error) {
        const reason = error instanceof Error ? error.message.split('\n')[0] : String(error);
        throw new Error(`Invalid YAML: ${reason}`);
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Invalid YAML: the top level must be a mapping');
    }

    return parsed as Record<string, unknown>;
}

export interface IResolvedConfigInput {
    config: object;
    configYaml: string | null;
}

// Exactly one source is used: YAML text when given (config is derived from it),
// otherwise the JSON config, which clears any stored YAML.
export function resolveConfigInput(
    config: object | undefined,
    configYaml: string | undefined,
): IResolvedConfigInput | null {
    if (configYaml !== undefined) {
        return { config: parseConfigYaml(configYaml), configYaml };
    }

    if (config !== undefined) {
        return { config, configYaml: null };
    }

    return null;
}
