// The parts of https://standardschema.dev that the SDK uses. The specification says to copy the types.

export interface StandardTyped<Input = unknown, Output = Input> {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly types?: { readonly input: Input; readonly output: Output } | undefined;
  };
}

type Issue = {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined;
};
type Result<Output> =
  | { readonly value: Output; readonly issues?: undefined }
  | { readonly issues: ReadonlyArray<Issue> };
type Convert = (options: { readonly target: 'draft-2020-12' }) => Record<string, unknown>;

/** A schema that checks values and describes itself as JSON Schema. */
export interface StandardSchema<Input = unknown, Output = Input> {
  readonly '~standard': StandardTyped<Input, Output>['~standard'] & {
    readonly validate: (value: unknown) => Result<Output> | Promise<Result<Output>>;
    readonly jsonSchema?: { readonly input: Convert; readonly output: Convert };
  };
}

/** ArkType schemas are functions, so both kinds count. */
export function isStandardSchema(value: object): value is StandardSchema {
  const standard: unknown = (value as Partial<StandardSchema>)['~standard'];
  return typeof standard === 'object' && standard !== null && 'validate' in standard;
}
