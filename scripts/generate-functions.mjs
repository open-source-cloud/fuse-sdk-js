// Writes the types of the functions of the engine, from the list that a running engine gives:
//   FUSE_URL=http://localhost:9090 node scripts/generate-functions.mjs v0.38.0
import { writeFile } from 'node:fs/promises';

const [version] = process.argv.slice(2);
if (version === undefined) throw new Error('say which version the engine is, such as v0.38.0');
const file = new URL('../packages/fuse/src/workflow/functions.ts', import.meta.url);
const response = await fetch(new URL('/v1/packages', process.env.FUSE_URL ?? 'http://localhost:9090'));
if (!response.ok) throw new Error(`the engine answered ${response.status}`);
const { items } = await response.json();

const types = {
  string: 'string',
  int: 'number',
  float: 'number',
  float64: 'number',
  bool: 'boolean',
  map: 'Values',
  'map[string]any': 'Values',
  'map[string]string': 'Record<string, string>',
  array: 'Any[]',
  any: 'Any',
  // Bytes travel in JSON as text or as numbers.
  '[]byte': 'Any',
};

function typeOf({ name, type, validations }) {
  const options = validations?.find((rule) => rule.startsWith('in='));
  if (options !== undefined && type === 'string')
    return options
      .slice(3)
      .split(',')
      .map((option) => `'${option}'`)
      .join(' | ');
  if (types[type] !== undefined) return types[type];
  if (type.startsWith('[]')) return `${typeOf({ name, type: type.slice(2) })}[]`;
  throw new Error(`unknown type ${type} of ${name}`);
}

const comment = (text) =>
  text ? `      /** ${text.replaceAll('*/', '* /').replaceAll(/\s+/g, ' ').trim()} */\n` : '';
const fields = (parameters, optional) =>
  (parameters ?? [])
    .filter(({ name }) => !name.startsWith('_'))
    .map(
      (field) =>
        `${comment(field.description)}      ${JSON.stringify(field.name)}${optional(field) ? '?' : ''}: ${typeOf(field)};\n`,
    )
    .join('');

const functions = items
  .filter(({ id }) => id === 'system' || id.startsWith('fuse/pkg/'))
  .flatMap((pkg) => pkg.functions.map(({ id, metadata }) => ({ id: `${pkg.id}/${id}`, metadata })))
  .toSorted((a, b) => (a.id < b.id ? -1 : 1))
  .map(({ id, metadata: { input, output } }) => {
    const more = input.customParameters ? ' & Values' : '';
    return `  '${id}': {
    input: {
${fields(input.parameters, (field) => !field.required)}    }${more};
    output: {
${fields(output.parameters, () => false)}    };
  };
`;
  });

await writeFile(
  file,
  `// Generated from Fuse ${version} by scripts/generate-functions.mjs. Do not edit.

// oxlint-disable-next-line typescript/no-explicit-any -- the engine takes and gives values of any type here
type Any = any;
type Values = Record<string, Any>;

/** The functions that come with Fuse ${version}, by name. */
export interface FuseFunctions {
${functions.join('')}}
`,
);
console.log(`${functions.length} functions of Fuse ${version}`);
