import type { JsonSchema } from '../json-schema.js';

/** A workflow as the engine takes it, and as a file for `fuse diff` and `fuse apply` has it. */
export interface WorkflowSchema extends WorkflowOptions {
  id: string;
  name: string;
  nodes: readonly WorkflowNode[];
  edges: readonly WorkflowEdge[];
  input?: DataContract;
  output?: DataContract & { value?: string };
}

/** The options of a workflow, as `docs/API.md` of the engine describes them. */
export interface WorkflowOptions {
  metadata?: Record<string, string>;
  tags?: Record<string, string>;
  /** What each run keeps, so that lists of runs can be filtered by it. `{{input.orderId}}` is a field of the input. */
  runMetadata?: Record<string, string>;
  /** How long a run may take. Durations are texts such as `30s` or `2h`. */
  timeout?: { total: string };
  /** How many runs may go on at once, for each `key` when it is set. */
  concurrency?: { limit: number; key?: string; priority?: string };
  /** Joins events that repeat into one run. */
  debounce?: { key?: string; wait: string; maxWait?: string };
  /** The limit of what the AI steps spend, in US dollars. */
  spendLimit?: { runUsd?: number; dayUsd?: number; monthUsd?: number };
  triggerConfig?: Trigger;
  onFailure?: {
    notify: { channel: 'email' | 'telegram' | 'whatsapp' | 'webhook'; input: Record<string, unknown> }[];
  };
  onEnd?: { notify: { url: string; secret: string; headers?: Record<string, string> }[] };
  [option: string]: unknown;
}

/** What starts the workflow by itself. */
export type Trigger =
  | { type: 'http' }
  | {
      type: 'cron';
      cron: {
        expression: string;
        timezone?: string;
        input?: Record<string, unknown>;
        environment?: string;
        overlap?: 'allow' | 'skip' | 'wait' | 'cancel';
        catchUp?: 'none' | 'last' | 'all';
        catchUpWindow?: string;
      };
    }
  | { type: 'webhook'; webhook: { path: string; [option: string]: unknown } }
  | { type: 'event'; event: { eventType: string; filter?: string } }
  | { type: 'queue'; queue: { driver: string; [option: string]: unknown } }
  | { type: 'email'; email: { address: string; environment?: string } };

export interface DataContract {
  /** A data model that the engine has, such as `order@2`. */
  model?: string;
  schema?: JsonSchema | Record<string, unknown>;
  /** Refuses fields that the schema does not have. `true` when not set. */
  strict?: boolean;
}

export interface RetryPolicy {
  /** How many more times to try after the first one. */
  maxAttempts: number;
  backoff: {
    type: 'fixed' | 'linear' | 'exponential';
    initialInterval: string;
    maxInterval?: string;
    multiplier?: number;
  };
}

export interface WorkflowNode {
  id: string;
  /** The package and the step, such as `acme/erp/find-order`. */
  function: string;
  retry?: RetryPolicy;
  timeout?: { execution: string };
  merge?: { strategy: 'append' | 'merge' | 'first' | 'last' | 'keyed' };
  /** What undoes the step when the run fails or is cancelled after it. */
  undo?: {
    function: string;
    input?: readonly InputMapping[];
    retry?: RetryPolicy;
    timeout?: { execution: string };
    evenIfFailed?: boolean;
  };
}

export interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  conditional?: {
    name: string;
    type?: 'exact' | 'expression' | 'default';
    value?: unknown;
    expression?: string;
  };
  input?: readonly InputMapping[];
  /** Followed only when the step fails. */
  onError?: boolean;
}

export type InputMapping =
  | { source: 'schema'; value: unknown; mapTo: string }
  | { source: 'flow' | 'secret' | 'credential'; variable: string; mapTo: string };
