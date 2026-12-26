// Generated from Fuse v0.39.0 by scripts/generate-functions.mjs. Do not edit.

// oxlint-disable-next-line typescript/no-explicit-any -- the engine takes and gives values of any type here
type Any = any;
type Values = Record<string, Any>;

/** The functions that come with Fuse v0.39.0, by name. */
export interface FuseFunctions {
  'fuse/pkg/a2a/cancel-task': {
    input: {
      /** Address of the agent, e.g. https://agent.example.com, or the full URL of its agent card */
      url: string;
      /** Bearer token sent to the agent. Map it from a credential */
      token?: string;
      /** Extra HTTP headers sent to the agent, such as an API key */
      headers?: Values;
      /** Seconds to wait for the agent */
      timeout?: number;
      /** Id of the task, as returned by send */
      taskId: string;
    };
    output: {
      /** Id of the task. Empty when the agent answered without one */
      taskId: string;
      /** Id of the conversation, to send with the next message */
      contextId: string;
      /** submitted, working, completed, failed, canceled, rejected, input-required or auth-required */
      state: string;
      /** Text of the answer, or what the agent says about its state */
      text: string;
      /** Structured data of the answer */
      data: Any[];
      /** Files of the answer: name, mediaType, and url or content in base64 */
      files: Any[];
      /** True when the answer was larger than 1 MiB and part of it was left out */
      truncated: boolean;
    };
  };
  'fuse/pkg/a2a/get-task': {
    input: {
      /** Address of the agent, e.g. https://agent.example.com, or the full URL of its agent card */
      url: string;
      /** Bearer token sent to the agent. Map it from a credential */
      token?: string;
      /** Extra HTTP headers sent to the agent, such as an API key */
      headers?: Values;
      /** Seconds to wait for the agent */
      timeout?: number;
      /** Id of the task, as returned by send */
      taskId: string;
    };
    output: {
      /** Id of the task. Empty when the agent answered without one */
      taskId: string;
      /** Id of the conversation, to send with the next message */
      contextId: string;
      /** submitted, working, completed, failed, canceled, rejected, input-required or auth-required */
      state: string;
      /** Text of the answer, or what the agent says about its state */
      text: string;
      /** Structured data of the answer */
      data: Any[];
      /** Files of the answer: name, mediaType, and url or content in base64 */
      files: Any[];
      /** True when the answer was larger than 1 MiB and part of it was left out */
      truncated: boolean;
    };
  };
  'fuse/pkg/a2a/send': {
    input: {
      /** Address of the agent, e.g. https://agent.example.com, or the full URL of its agent card */
      url: string;
      /** Bearer token sent to the agent. Map it from a credential */
      token?: string;
      /** Extra HTTP headers sent to the agent, such as an API key */
      headers?: Values;
      /** Seconds to wait for the agent */
      timeout?: number;
      /** Text for the agent. Required unless data is given */
      message?: string;
      /** Structured data for the agent */
      data?: Values;
      /** Conversation to continue, from an earlier call */
      contextId?: string;
      /** Task to answer, when an earlier call returned state input-required */
      taskId?: string;
      /** Wait for the task to end. When false, returns at once with the taskId */
      wait?: boolean;
    };
    output: {
      /** Id of the task. Empty when the agent answered without one */
      taskId: string;
      /** Id of the conversation, to send with the next message */
      contextId: string;
      /** submitted, working, completed, failed, canceled, rejected, input-required or auth-required */
      state: string;
      /** Text of the answer, or what the agent says about its state */
      text: string;
      /** Structured data of the answer */
      data: Any[];
      /** Files of the answer: name, mediaType, and url or content in base64 */
      files: Any[];
      /** True when the answer was larger than 1 MiB and part of it was left out */
      truncated: boolean;
    };
  };
  'fuse/pkg/ai/agent': {
    input: {
      /** The task / goal the agent should accomplish */
      input: string;
      /** Provider registry key (e.g. openai, ollama). Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Optional system instruction prepended to the conversation */
      systemPrompt?: string;
      /** Sampling temperature; if omitted the provider default is used */
      temperature?: number;
      /** Maximum reasoning iterations over the whole run, restarts included (clamped to [1, 100]) */
      maxIterations?: number;
      /** Working time the whole run may take, restarts included, as a duration such as 90s, 30m or 12h (max 720h) */
      timeout?: string;
      /** Optional allowlist of full function ids the agent may use as tools; empty means all eligible built-in tools; functions of imported (rest) packages, of fuse/pkg/data and slow tools such as system/sleep are offered only when listed here; credential references are not resolved in tool arguments the model writes */
      allowedTools?: Any[];
      /** Optional token budget for the running transcript (approximate); 0/absent disables trimming (ADR-0028) */
      maxContextTokens?: number;
      /** Optional id of the conversation this message belongs to, usually mapped from the trigger. The agent then remembers the earlier messages with the same id in this workflow and environment, within maxContextTokens (32000 when absent). Empty means no memory */
      conversation?: string;
      /** Optional id of the person or thing the agent remembers across conversations, such as a customer id, usually mapped from the trigger. Questions and answers are kept, the ones that fit the message are given to the model, and it can search for more. Whoever chooses the id can read the memory through the agent, so take it from a source you trust (ADR-0074) */
      memory?: string;
      /** When over maxContextTokens: 'drop-oldest' (default) or 'summarize' (an extra LLM call summarizes dropped turns) */
      contextStrategy?: 'drop-oldest' | 'summarize';
      /** Optional MCP servers whose tools the agent may use: a list of {name, credential, tools, timeout}. credential is the id of a credential with url and token fields (the model never sees them); tools is an optional allowlist of tool names (empty offers all, up to 64); timeout is in seconds (default 30, max 300). Tools are offered as mcp__<name>__<tool> */
      mcpServers?: Any[];
      /** Optional functions offered as tools with some inputs fixed by the node: a list of {function, bind, name, description}. bind maps input names to values, usually credential references such as {{credential:reporting.dsn}}; bound inputs are hidden from the model and filled in by the engine. Lets an agent use functions that take a credential, such as fuse/pkg/sql/query with dsn bound. name and description are what the model reads, so one function, such as system/subworkflow, can be offered several times. Offered even when allowedTools does not list them */
      toolBindings?: Any[];
      /** Optional other agents this one may ask: a list of {schemaId, name, description}. Each is a workflow that takes message and contextId from its trigger and hands them to its own ai/agent node. name and description are what the model reads. The two agents share a conversation as long as this one's (ADR-0073) */
      agents?: Any[];
      /** Optional. Lets the agent write workflows of its own, run them, read their runs and correct them: an object {timeout, maxRuns, turnOn}, which may be empty. timeout is the longest a run of such a workflow may take (default 10m, max 720h), maxRuns how many it may start in one run of the agent (default 20, max 200). Such a workflow can use only what the agent has as a tool, through allowedTools and toolBindings, and functions that choose, repeat, wait or compute. It starts by itself only with turnOn, an object {approval, minInterval, webhookToken}: the agent asks for a schedule or a webhook and the people in approval.approvers decide. approval takes the inputs of fuse/pkg/approval/request, such as approvers, language and emailFrom, minInterval is the shortest time between two starts of a schedule (default 1h), and webhookToken is a reference to the token callers of a webhook send, instead of an API key (ADR-0112) */
      workflows?: Values;
      /** Optional list of {name,type,required,description} fields, which may be nested (docs/AI-DATA.md); when set the final output is a validated object matching this schema (ADR-0030) */
      outputSchema?: Any[];
    };
    output: {
      /** The agent's final text answer */
      output: string;
      /** Aggregated token usage across all reasoning steps */
      usage: Values;
      /** Trace of each tool call: tool, arguments, and result or error */
      steps: Any[];
    };
  };
  'fuse/pkg/ai/chat': {
    input: {
      /** The user message / prompt sent to the model */
      input: string;
      /** Provider registry key (e.g. openai, ollama). Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Optional system instruction prepended to the conversation */
      systemPrompt?: string;
      /** Sampling temperature; if omitted the provider default is used */
      temperature?: number;
      /** Optional list of {name,type,required,description} fields, which may be nested (docs/AI-DATA.md); when set the output is a validated object matching this schema (ADR-0030) */
      outputSchema?: Any[];
    };
    output: {
      /** The model's text response */
      output: string;
      /** The model that answered */
      model: string;
      /** Token usage: promptTokens, completionTokens, totalTokens, cachedTokens */
      usage: Values;
    };
  };
  'fuse/pkg/ai/classify': {
    input: {
      /** Text to classify */
      input: string;
      /** Allowed classes: a list of labels, or of {label, description} to tell the model what each one covers */
      classes: Any[];
      /** Extra rules for the model */
      instructions?: string;
      /** Confidence from 0 to 1 below which the classification is not accepted */
      minConfidence?: number;
      /** Label to return when the classification is not accepted, for example 'review'. Without it the model's label is returned with accepted false */
      fallbackLabel?: string;
      /** Provider registry key. Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Sampling temperature (0 is usual for classification); if omitted the provider default is used */
      temperature?: number;
      /** Models to try, in order, when the model fails or its answer is not valid: a list of model ids, or of {provider, model} for another provider */
      fallbackModels?: Any[];
      /** Use decision models, tried in order, instead of a chat model: the confidence is then the probability the model gave the label. Needs the openrouter provider, for example ['typesafe/jev-1.16'] */
      decisionModels?: Any[];
      /** Only for decision models: use only backends that do not keep the input nor train on it */
      zeroDataRetention?: boolean;
    };
    output: {
      /** {label, confidence, accepted}. suggestedLabel is the model's label when fallbackLabel replaced it; probabilities by label come from decision models */
      output: Values;
      /** The model that answered */
      model: string;
      /** Token usage: promptTokens, completionTokens, totalTokens, cachedTokens */
      usage: Values;
    };
  };
  'fuse/pkg/ai/decide': {
    input: {
      /** What to decide about: text, an object or a list */
      input: Any;
      /** Questions to answer: a list of {name, type, question, options, minProbability}. type is yesno (default), choice or score. options is {true, false} descriptions for yesno (optional), a list of labels or a map of label to description for choice, and a list from lowest to highest for score. minProbability (0 to 1) leaves the question undecided when the model is less sure than that */
      questions: Any[];
      /** Provider registry key. It must serve decision models, which only openrouter does */
      provider?: string;
      /** Decision models, tried in order until one answers. Defaults to typesafe/jev-1.16, google/gemini-decision-2 */
      models?: Any[];
      /** Only for decision models: use only backends that do not keep the input nor train on it */
      zeroDataRetention?: boolean;
    };
    output: {
      /** By question name: {decided, answer, probability}. answer is a bool, a label or a position on the scale starting at 0, and is absent when decided is false. choice and score also have probabilities */
      output: Values;
      /** The model that answered */
      model: string;
      /** Token usage: promptTokens, completionTokens, totalTokens, cachedTokens */
      usage: Values;
    };
  };
  'fuse/pkg/ai/extract': {
    input: {
      /** Text to extract fields from */
      input: string;
      /** Fields to extract: a list of {name, type, description, required}. Types: string, int, float, bool, array, map, any. An object or array may list its own fields, an array of values names their type in items, and a text may have an enum or a format (date, date-time, decimal). Required unless schema is set */
      fields?: Any[];
      /** JSON Schema of the output, an object schema, instead of fields */
      schema?: Values;
      /** Extra rules for the model, added to the system prompt */
      instructions?: string;
      /** Provider registry key. Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Models to try, in order, when the model fails or its answer is not valid: a list of model ids, or of {provider, model} for another provider */
      fallbackModels?: Any[];
      /** Sampling temperature. Defaults to 0 so the same input gives the same output */
      temperature?: number;
    };
    output: {
      /** The extracted fields; optional fields the text does not contain are absent */
      output: Values;
      /** The model that answered */
      model: string;
      /** Token usage: promptTokens, completionTokens, totalTokens, cachedTokens */
      usage: Values;
    };
  };
  'fuse/pkg/ai/transform': {
    input: {
      /** The record to transform: an object, a list or text */
      input: Any;
      /** Target fields: a list of {name, type, description, required}. Types: string, int, float, bool, array, map, any. An object or array may list its own fields, an array of values names their type in items, and a text may have an enum or a format (date, date-time, decimal) */
      outputSchema: Any[];
      /** Extra rules for the model, added to the system prompt */
      instructions?: string;
      /** Provider registry key. Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Models to try, in order, when the model fails or its answer is not valid: a list of model ids, or of {provider, model} for another provider */
      fallbackModels?: Any[];
      /** Sampling temperature. Defaults to 0 so the same input gives the same output */
      temperature?: number;
    };
    output: {
      /** The record in the target schema */
      output: Values;
      /** The model that answered */
      model: string;
      /** Token usage: promptTokens, completionTokens, totalTokens, cachedTokens */
      usage: Values;
    };
  };
  'fuse/pkg/analysis/ab-test': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with the name of the version a person saw, e.g. page */
      variant: string;
      /** With one item per person: field with what happened, true or false (or 1 or 0) for a conversion, or a number such as the amount spent */
      result?: string;
      /** Instead of result, with one item per variant: field with the number of people */
      visitors?: string;
      /** With visitors: field with how many of them did it */
      conversions?: string;
      /** The variant the others are compared with. Default: the first one in the items */
      control?: Any;
      /** How sure to be before a difference counts, in percent: from 80 to 99 */
      level?: number;
      /** The smallest change that would matter to you, in percent of the control */
      minChange?: number;
      /** Warn when the variants did not get about the same number of people. Set false when that was on purpose */
      evenSplit?: boolean;
    };
    output: {
      /** For each variant other than the control: variant, verdict (better, worse, noRelevantDifference or notEnough), difference, low, high, changePercent, pValue and neededPerVariant */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** For each variant: variant, count and mean, with conversions when the result is yes or no. mean is then the share that converted, from 0 to 1 */
      variants: Any[];
      /** The variant the others were compared with */
      control: Any;
      /** The variant with the highest mean among those that are better than the control. Null when none is */
      winner: Any;
      /** What makes the test doubtful, as {code, text} */
      warnings: Any[];
    };
  };
  'fuse/pkg/analysis/abc-curve': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** What to rank, e.g. product, customer or supplier */
      groupBy: string[];
      /** Field with the numbers to add up, e.g. total */
      field: string;
      /** Class A is the largest ones that together make this percentage of the total */
      a?: number;
      /** Class B goes on up to this percentage. The rest is class C */
      b?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Sum of the totals above 0, which the shares are a part of */
      total: number;
      /** For each class: class, count, countPercent, total and sharePercent */
      classes: Any[];
    };
  };
  'fuse/pkg/analysis/anomalies': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields with the numbers to check, e.g. total, taxRate */
      fields: string[];
      /** Compare each item only with items that have the same values here, e.g. supplier or category */
      groupBy?: string[];
      /** difference (default) looks at how far a value is from the typical one. ratio looks at how many times larger or smaller it is, which suits prices and spending. It needs values above 0 */
      scale?: 'difference' | 'ratio';
      /** How unusual a value must be. Lower finds more, higher finds less */
      limit?: number;
      /** Leave out values within this percentage of the typical one, e.g. 5 */
      minChange?: number;
      /** How many values a group needs before its items are judged, at least 4 */
      minHistory?: number;
      /** With since: field with the date of the item */
      date?: string;
      /** Only check items from this date on, as YYYY-MM-DD, and compare them with the earlier ones */
      since?: string;
      /** Field that receives what was found */
      as?: string;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Number of values compared */
      checked: number;
      /** Number of values that are missing */
      missing: number;
      /** Number of values in groups with too little history to say what is normal */
      notJudged: number;
      /** The first 100 of those groups, as {group, field, history} */
      smallGroups: Any[];
    };
  };
  'fuse/pkg/analysis/choose': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with what an item is worth, e.g. profit */
      value: string;
      /** What the chosen items may use together, as {field: most}, e.g. {"cost": 10000, "hours": 40} */
      limits: Values;
    };
    output: {
      /** The items to choose, in the order given */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** The other items */
      rejected: Any[];
      /** What the chosen items are worth */
      total: number;
      /** How much of each limit they use */
      used: Values;
      /** True when no other choice is worth more. False when the search was cut short */
      exact: boolean;
      /** No choice can be worth more than this */
      bestPossible: number;
    };
  };
  'fuse/pkg/analysis/forecast': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with the date of the item */
      date: string;
      /** Field with the numbers to forecast. Not needed with op count */
      field?: string;
      /** Length of a period: month (default), week (from Monday) or day */
      every?: 'month' | 'week' | 'day';
      /** How the items of a period become one number: sum (default), count, avg, or last for balances */
      op?: 'sum' | 'count' | 'avg' | 'last';
      /** How many periods to forecast */
      periods?: number;
      /** Make one forecast for each value of these fields, e.g. product */
      groupBy?: string[];
      /** How often the real number should fall between low and high, in percent: from 50 to 99 */
      level?: number;
      /** Last day with complete data, as YYYY-MM-DD. Later items and unfinished periods are left out. Without it, a last period that looks unfinished is left out */
      until?: string;
    };
    output: {
      /** The forecast, as the groupBy fields and {date, value, low, high}. date is the first day of the period. A series with too little history has no items */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** False when the history of any series is too short for a forecast */
      enough: boolean;
      /** The lowest confidence of all series: none, low or normal */
      confidence: string;
      /** For each series: group, enough, confidence, periods, from, to, method, typicalErrorPercent, simpleErrorPercent and warnings, as {code, text} */
      series: Any[];
    };
  };
  'fuse/pkg/analysis/reconcile': {
    input: {
      /** First list of records, e.g. the sales. Required without leftFile */
      left?: Any[];
      /** Second list of records, e.g. the bank statement. Required without rightFile */
      right?: Any[];
      /** Instead of left: the rowsFile output of an earlier node */
      leftFile?: Values;
      /** Instead of right: the rowsFile output of an earlier node */
      rightFile?: Values;
      /** Field with the amount: a name, or {left, right} when the names differ. A payment must have the same sign on both sides */
      amount: Any;
      /** Field with the date, given like amount. Without it, dates are not compared */
      date?: Any;
      /** Field with an id that both sides share, given like amount, e.g. a payment id. The same key always matches, and two different keys never do */
      key?: Any;
      /** Field with a description, given like amount. Words in common say which of several records is the right one */
      text?: Any;
      /** How many days apart two dates may be */
      days?: number;
      /** How far apart two amounts may be, e.g. 0.05 */
      tolerance?: number;
      /** The same as a percentage of the left amount, e.g. 5 for card fees of up to 5%. The larger of the two is used */
      tolerancePercent?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** Every record once, as {status, reason, by, left, right, amountDifference, days, alternatives}. status is matched, review, leftOnly or rightOnly */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Pairs that no other record fits as well */
      matched: number;
      /** Pairs a person should look at: reason says why */
      review: number;
      /** Left records without a pair */
      leftOnly: number;
      /** Right records without a pair */
      rightOnly: number;
      /** Sums of the amounts: left, right, difference, leftOnly, rightOnly, and pairDifference for the pairs whose amounts differ */
      totals: Values;
    };
  };
  'fuse/pkg/analysis/scenarios': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** The assumptions of today, as {name: number}, e.g. {"price": 100, "taxRate": 0.18} */
      values: Values;
      /** What could change, as {name, values, changePercent}. values replaces an assumption, and changePercent moves it: {"name": "sales fall", "changePercent": {"units": -20}} */
      scenarios: Any[];
      /** What to compute, in order, as {as, expression}. Expressions read values, item and the results before them as result, e.g. {"as": "tax", "expression": "result.revenue * values.taxRate"} */
      formulas: Any[];
      /** Figures computed once from the sums of the results, as {name: expression}, e.g. {"margin": "result.profit / result.revenue"} */
      ratios?: Values;
    };
    output: {
      /** One per scenario, base first, as {scenario, results, difference, differencePercent}. The differences are from base */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
    };
  };
  'fuse/pkg/analysis/schedule': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** When the plan begins, as 2026-12-26T08:00:00-03:00 */
      start: string;
      /** The names of the machines or people, or {name, from} when one is free only later */
      machines: Any[];
      /** Field with how long a job takes */
      duration: string;
      /** Unit of duration and setup: hours (default) or minutes */
      unit?: 'hours' | 'minutes';
      /** Field with when a job must be ready. A date without a time is the end of that day */
      due?: string;
      /** Field with how much a late hour of this job counts. Default 1 */
      priority?: string;
      /** Field with the machine, or list of machines, that can do the job. Empty means any */
      allowed?: string;
      /** Field that needs a change of the machine when it differs from the job before, e.g. color */
      setupBy?: string;
      /** How long that change takes */
      setup?: number;
    };
    output: {
      /** The jobs by machine and start, each with a field plan: {machine, position, start, end, lateHours}. lateHours is null without a due date */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** Jobs that end after they are due */
      lateJobs: number;
      /** Sum of their late hours */
      lateHours: number;
      /** When the last job ends */
      end: string;
      /** For each machine: name, jobs, busyHours, setupHours and end */
      machines: Any[];
      /** The same jobs in the order given, each on the first free machine, to compare: lateJobs, lateHours and end */
      inOrder: Values;
    };
  };
  'fuse/pkg/analysis/segments': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field that says who bought, e.g. customerId */
      customer: string;
      /** Field with the date of the purchase */
      date: string;
      /** Field with the amount of the purchase. Refunds are below 0 */
      amount: string;
      /** The day to look back from, as YYYY-MM-DD. Default: the last date in the items */
      until?: string;
      /** A customer is slowing after this many times the usual time between purchases */
      slowingAfter?: number;
      /** A customer is lost after this many times the usual time between purchases */
      lostAfter?: number;
      /** Value A is the largest customers that together make this percentage of the total */
      a?: number;
      /** Value B goes on up to this percentage. The rest is value C */
      b?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** For each segment found: activity, value, count, total and sharePercent */
      segments: Any[];
      /** The usual days between two purchases of a customer. Null when nobody bought twice */
      typicalDays: number;
      /** The day looked back from */
      until: string;
      /** Customers left out because they have only refunds */
      left: number;
    };
  };
  'fuse/pkg/approval/request': {
    input: {
      /** What needs approval, in one line (up to 200 characters) */
      title: string;
      /** Details the person needs to decide. Plain text, up to 10000 characters */
      message?: string;
      /** Who can answer; the first answer decides. A list of e-mails, phone numbers with country code, or {email or whatsapp, name} */
      approvers: Any;
      /** Time to answer, e.g. 30m, 72h. Up to 720h */
      expiresIn?: string;
      /** fail (default): a rejection or an expired request fails the node. continue: the node succeeds and its edges choose the path by approved */
      onReject?: 'fail' | 'continue';
      /** Language of the messages and the page: en or pt-BR */
      language?: 'en' | 'pt-BR';
      /** smtp (default), resend or cloudflare, as in email/send */
      emailDriver?: 'smtp' | 'resend' | 'cloudflare';
      /** Sender. Required to ask by e-mail */
      emailFrom?: string;
      /** smtp: server host */
      emailHost?: string;
      /** smtp: port */
      emailPort?: number;
      /** smtp: starttls (default), tls or none */
      emailSecurity?: 'starttls' | 'tls' | 'none';
      /** smtp: user. Map it from a credential */
      emailUsername?: string;
      /** smtp: password. Map it from a credential */
      emailPassword?: string;
      /** resend: API key. Map it from a credential */
      emailApiKey?: string;
      /** cloudflare: API token. Map it from a credential */
      emailApiToken?: string;
      /** cloudflare: account id */
      emailAccountId?: string;
      /** Access token. Required to ask by WhatsApp. Map it from a credential */
      whatsappToken?: string;
      /** Business phone number id. Required to ask by WhatsApp */
      whatsappPhoneNumberId?: string;
      /** Approved template, needed when the person has not written in the last 24 hours. Its body gets the title as {{1}} and its first button is a link ending in {{1}} */
      whatsappTemplate?: string;
      /** Language code of the template, e.g. pt_BR */
      whatsappTemplateLanguage?: string;
    };
    output: {
      /** True only when a person approved */
      approved: boolean;
      /** approved, rejected or expired */
      decision: string;
      /** What the person wrote with the answer */
      comment: string;
      /** E-mail or phone of the person whose link was used */
      decidedBy: string;
      /** When it was decided, RFC 3339 */
      decidedAt: string;
      /** Id of the approval */
      approvalId: string;
    };
  };
  'fuse/pkg/archive/zip-read': {
    input: {
      /** File key of the ZIP */
      file?: string;
      /** Inline ZIP in base64, used when file is not set */
      contentBase64?: string;
      /** Which files to read, by name without folder: *.xml. Case is ignored */
      match?: string;
      /** Text encoding: utf-8 (default), latin1 (ISO-8859-1) or windows-1252 */
      encoding?: 'utf-8' | 'latin1' | 'windows-1252';
    };
    output: {
      /** The files read, in the order of the ZIP: name (with folder), size in bytes and text */
      entries: Any[];
      /** How many files were read */
      count: number;
      /** How many files did not match */
      skipped: number;
    };
  };
  'fuse/pkg/archive/zip-write': {
    input: {
      /** The files to put in the ZIP, in order. Each is a file key, or an object with name (with folder) and one of file (a file key), text or contentBase64 */
      entries: Any[];
      /** File key to write the ZIP to. When empty it is returned inline, up to 1 MiB */
      output?: string;
    };
    output: {
      /** Key the ZIP was written to, when output is set */
      file: string;
      /** The ZIP in base64, when output is not set */
      contentBase64: string;
      /** Size of the ZIP in bytes */
      size: number;
      /** How many files are in the ZIP */
      count: number;
    };
  };
  'fuse/pkg/aws/s3-get': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key to save the object to. When empty the object is returned inline (up to 1 MiB) */
      file?: string;
      /** Use path style URLs (bucket in the path), needed by most S3 compatible services */
      forcePathStyle?: boolean;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** Object store key the object was saved to */
      file: string;
      /** The object as text, when no file was given and it is UTF-8 */
      content: string;
      /** The object as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/aws/s3-list': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Only keys that start with this prefix */
      prefix?: string;
      /** Maximum objects to return (default 1000) */
      limit?: number;
      /** Use path style URLs (bucket in the path), needed by most S3 compatible services */
      forcePathStyle?: boolean;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** Objects: key, size, updated, contentType, etag */
      objects: Any[];
      /** Number of objects returned */
      count: number;
      /** True when there are more objects than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/aws/s3-presign': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** GET to download or PUT to upload (default GET) */
      method?: 'GET' | 'PUT';
      /** Seconds the URL stays valid (default 900, max 604800) */
      expiresIn?: number;
      /** Use path style URLs (bucket in the path), needed by most S3 compatible services */
      forcePathStyle?: boolean;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** The signed URL */
      url: string;
      /** HTTP method the URL allows */
      method: string;
      /** When the URL expires (RFC 3339) */
      expiresAt: string;
    };
  };
  'fuse/pkg/aws/s3-put': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Content type (default application/octet-stream) */
      contentType?: string;
      /** Use path style URLs (bucket in the path), needed by most S3 compatible services */
      forcePathStyle?: boolean;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** Object key written */
      key: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/aws/sns-publish': {
    input: {
      /** Topic ARN */
      topicArn: string;
      /** Message body: text is sent as is, anything else as JSON */
      body?: Any;
      /** Message attributes or application properties */
      attributes?: Record<string, string>;
      /** Subject, used by e-mail subscriptions */
      subject?: string;
      /** Message group id (FIFO topics) */
      groupId?: string;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** Id the provider gave the message */
      messageId: string;
    };
  };
  'fuse/pkg/aws/sqs-send': {
    input: {
      /** Queue URL */
      queueUrl: string;
      /** Message body: text is sent as is, anything else as JSON */
      body?: Any;
      /** Message attributes or application properties */
      attributes?: Record<string, string>;
      /** Message group id (FIFO queues) */
      groupId?: string;
      /** Deduplication id (FIFO queues). The default is the key of the step, which is the same when it runs again */
      deduplicationId?: string;
      /** Delay before the message is visible (0 to 900) */
      delaySeconds?: number;
      /** AWS region (default from the environment) */
      region?: string;
      /** Access key id. Map it from a credential; required unless the server allows ambient credentials */
      accessKeyId?: string;
      /** Secret access key. Map it from a credential */
      secretAccessKey?: string;
      /** Session token for temporary credentials */
      sessionToken?: string;
      /** Custom endpoint, for S3 compatible storage (R2, MinIO) or LocalStack */
      endpoint?: string;
    };
    output: {
      /** Id the provider gave the message */
      messageId: string;
    };
  };
  'fuse/pkg/azure/blob-get': {
    input: {
      /** Container name */
      container: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key to save the object to. When empty the object is returned inline (up to 1 MiB) */
      file?: string;
      /** Storage account connection string. Map it from a credential */
      connectionString?: string;
      /** Storage account name, with accountKey, when there is no connection string */
      accountName?: string;
      /** Storage account key. Map it from a credential */
      accountKey?: string;
      /** Account URL (https://<account>.blob.core.windows.net), for DefaultAzureCredential when the server allows ambient credentials */
      accountUrl?: string;
    };
    output: {
      /** Object store key the object was saved to */
      file: string;
      /** The object as text, when no file was given and it is UTF-8 */
      content: string;
      /** The object as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/azure/blob-list': {
    input: {
      /** Container name */
      container: string;
      /** Only keys that start with this prefix */
      prefix?: string;
      /** Maximum objects to return (default 1000) */
      limit?: number;
      /** Storage account connection string. Map it from a credential */
      connectionString?: string;
      /** Storage account name, with accountKey, when there is no connection string */
      accountName?: string;
      /** Storage account key. Map it from a credential */
      accountKey?: string;
      /** Account URL (https://<account>.blob.core.windows.net), for DefaultAzureCredential when the server allows ambient credentials */
      accountUrl?: string;
    };
    output: {
      /** Objects: key, size, updated, contentType, etag */
      objects: Any[];
      /** Number of objects returned */
      count: number;
      /** True when there are more objects than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/azure/blob-put': {
    input: {
      /** Container name */
      container: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Content type (default application/octet-stream) */
      contentType?: string;
      /** Storage account connection string. Map it from a credential */
      connectionString?: string;
      /** Storage account name, with accountKey, when there is no connection string */
      accountName?: string;
      /** Storage account key. Map it from a credential */
      accountKey?: string;
      /** Account URL (https://<account>.blob.core.windows.net), for DefaultAzureCredential when the server allows ambient credentials */
      accountUrl?: string;
    };
    output: {
      /** Object key written */
      key: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/azure/blob-sas-url': {
    input: {
      /** Container name */
      container: string;
      /** Object key (path in the bucket) */
      key: string;
      /** GET to download or PUT to upload (default GET) */
      method?: 'GET' | 'PUT';
      /** Seconds the URL stays valid (default 900, max 604800) */
      expiresIn?: number;
      /** Storage account connection string. Map it from a credential */
      connectionString?: string;
      /** Storage account name, with accountKey, when there is no connection string */
      accountName?: string;
      /** Storage account key. Map it from a credential */
      accountKey?: string;
      /** Account URL (https://<account>.blob.core.windows.net), for DefaultAzureCredential when the server allows ambient credentials */
      accountUrl?: string;
    };
    output: {
      /** The signed URL */
      url: string;
      /** HTTP method the URL allows */
      method: string;
      /** When the URL expires (RFC 3339) */
      expiresAt: string;
    };
  };
  'fuse/pkg/azure/servicebus-send': {
    input: {
      /** Queue or topic name */
      queue: string;
      /** Message body: text is sent as is, anything else as JSON */
      body?: Any;
      /** Message attributes or application properties */
      attributes?: Record<string, string>;
      /** Service Bus connection string. Map it from a credential */
      connectionString?: string;
      /** <name>.servicebus.windows.net, for DefaultAzureCredential when there is no connection string and the server allows ambient credentials */
      namespace?: string;
      /** Session id, for session enabled queues */
      sessionId?: string;
      /** Content type of the message */
      contentType?: string;
    };
    output: {
      /** Id the provider gave the message */
      messageId: string;
    };
  };
  'fuse/pkg/brasilapi/b3-funds': {
    input: {
      /** Fund type: FII, SETORIAL, FIAGRO-FII, FIAGRO-FIDC, FIAGRO-FIP, FIP or FIA */
      typeFund: 'FII' | 'SETORIAL' | 'FIAGRO-FII' | 'FIAGRO-FIDC' | 'FIAGRO-FIP' | 'FIP' | 'FIA';
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/b3-stocks': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/banks-get': {
    input: {
      /** Bank code (COMPE), for example 1 or 237 */
      code: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/banks-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/brokers-get': {
    input: {
      /** CNPJ, digits only or formatted */
      cnpj: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/brokers-list': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/business-days': {
    input: {
      /** Start date in YYYY-MM-DD format */
      dataInicial: string;
      /** End date in YYYY-MM-DD format */
      dataFinal: string;
      /** Whether national holidays count as non business days */
      incluirFeriadosNacionais?: boolean;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cep-v1': {
    input: {
      /** CEP with 8 digits */
      cep: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cep-v2': {
    input: {
      /** CEP with 8 digits */
      cep: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cep-v3': {
    input: {
      /** CEP with 8 digits */
      cep: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cid10-get': {
    input: {
      /** ICD-10 code, for example A00 */
      code: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cid10-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cnpj': {
    input: {
      /** CNPJ, digits only or formatted */
      cnpj: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cpf': {
    input: {
      /** CPF, digits only or formatted */
      cpf: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-cities-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-cities-search': {
    input: {
      /** City name or part of it */
      name: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-forecast': {
    input: {
      /** CPTEC city code from cptec-cities-search */
      cityCode: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-forecast-coordinates': {
    input: {
      /** Latitude */
      lat: number;
      /** Longitude */
      long: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-forecast-days': {
    input: {
      /** CPTEC city code from cptec-cities-search */
      cityCode: number;
      /** Number of forecast days (1 to 6) */
      days: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-waves': {
    input: {
      /** CPTEC city code from cptec-cities-search */
      cityCode: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-waves-days': {
    input: {
      /** CPTEC city code from cptec-cities-search */
      cityCode: number;
      /** Number of forecast days (1 to 6) */
      days: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-weather-airport': {
    input: {
      /** Airport ICAO code, for example SBGR */
      airport: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/cptec-weather-capitals': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ddd-by-uf': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ddd-get': {
    input: {
      /** DDD area code, for example 11 */
      ddd: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ddd-get-v2': {
    input: {
      /** DDD area code, for example 11 */
      ddd: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ddd-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/elections-candidacies': {
    input: {
      /** Election id from elections-ordinary */
      election: string;
      /** Election year */
      year: string;
      /** Municipality code used by the TSE */
      municipality: string;
      /** Position code from elections-positions */
      position: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/elections-candidate': {
    input: {
      /** Candidate id */
      candidato: string;
      /** Election id from elections-ordinary */
      election: string;
      /** Election year */
      year: string;
      /** Municipality code used by the TSE */
      municipality: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/elections-ordinary': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/elections-positions': {
    input: {
      /** Election id from elections-ordinary */
      election: string;
      /** Municipality code used by the TSE */
      municipality: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/elections-years': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/exchange-currencies': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/exchange-quote': {
    input: {
      /** Currency code: AUD, CAD, CHF, DKK, EUR, GBP, JPY, SEK or USD */
      moeda: string;
      /** Date in YYYY-MM-DD format (data available from 1984-11-28) */
      data: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-brands': {
    input: {
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-brands-by-type': {
    input: {
      /** Vehicle type: carros, motos or caminhoes */
      vehicleType: 'carros' | 'motos' | 'caminhoes';
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-details': {
    input: {
      /** Vehicle type: carros, motos or caminhoes */
      vehicleType: 'carros' | 'motos' | 'caminhoes';
      /** Brand code from fipe-brands-by-type */
      makerCode: number;
      /** Model code from fipe-models */
      modelCode: number;
      /** Year code from fipe-years, for example 2014-1 */
      yearCode: string;
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-models': {
    input: {
      /** Vehicle type: carros, motos or caminhoes */
      vehicleType: 'carros' | 'motos' | 'caminhoes';
      /** Brand code from fipe-brands-by-type */
      makerCode: number;
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-price': {
    input: {
      /** FIPE code, for example 001004-9 */
      fipeCode: string;
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-tables': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/fipe-years': {
    input: {
      /** Vehicle type: carros, motos or caminhoes */
      vehicleType: 'carros' | 'motos' | 'caminhoes';
      /** Brand code from fipe-brands-by-type */
      makerCode: number;
      /** Model code from fipe-models */
      modelCode: number;
      /** FIPE reference table code (defaults to the current table) */
      tabela_referencia?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/funds-get': {
    input: {
      /** CNPJ, digits only or formatted */
      cnpj: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/funds-list': {
    input: {
      /** Page number */
      page?: number;
      /** Page size (1 to 200) */
      size?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/geolocation': {
    input: {
      /** Latitude */
      latitude: string;
      /** Longitude */
      longitude: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/holidays': {
    input: {
      /** Year, for example 2026 */
      ano: number;
      /** State code (UF) to include state holidays */
      uf?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-by-cnes': {
    input: {
      /** CNES establishment code */
      cnes: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-ciatox': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-nearby': {
    input: {
      /** Origin CEP */
      cep?: string;
      /** Origin latitude, used with longitude */
      latitude?: number;
      /** Origin longitude, used with latitude */
      longitude?: number;
      /** Origin municipality, used with uf */
      municipio?: string;
      /** Origin state code, used with municipio */
      uf?: string;
      /** Search radius in kilometers */
      raio_km?: number;
      /** Restricts the search to one category: peconhentos, oncologia or raras */
      vertical?: 'peconhentos' | 'oncologia' | 'raras';
      /** Care type, for example escorpiao, cascavel or a cancer type (see hospitals-options) */
      atendimento?: string;
      /** Maximum number of items to return */
      limit?: number;
      /** Offset for pagination */
      offset?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-options': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-search': {
    input: {
      /** Restricts the search to one category: peconhentos, oncologia or raras */
      vertical?: 'peconhentos' | 'oncologia' | 'raras';
      /** State code (UF), for example SP or RJ */
      uf?: string;
      /** Municipality name, partial match */
      municipio?: string;
      /** Care type, for example escorpiao, cascavel or a cancer type (see hospitals-options) */
      atendimento?: string;
      /** Free text search by name or address */
      q?: string;
      /** Maximum number of items to return */
      limit?: number;
      /** Offset for pagination */
      offset?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/hospitals-states': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-cnae-class': {
    input: {
      /** CNAE class code */
      classe: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-cnae-classes': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-cnae-division': {
    input: {
      /** CNAE division code */
      divisao: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-cnae-group': {
    input: {
      /** CNAE group code */
      grupo: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-municipalities': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Comma separated providers: dados-abertos-br, gov, wikipedia */
      providers?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-regions-get': {
    input: {
      /** Region IBGE code or abbreviation, for example 3 or SE */
      regionCode: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-regions-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-states-by-region': {
    input: {
      /** Region IBGE code, 1 to 5 */
      regionCode: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-states-get': {
    input: {
      /** State IBGE code or abbreviation, for example 35 or SP */
      code: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibge-states-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-lc116-get': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Item code */
      codigo: string;
      /** Exception code (ex) of the item, when there is one */
      ex?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-lc116-list': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-nbs-get': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Item code */
      codigo: string;
      /** Exception code (ex) of the item, when there is one */
      ex?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-nbs-list': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-ncm-get': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Item code */
      codigo: string;
      /** Exception code (ex) of the item, when there is one */
      ex?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-ncm-list': {
    input: {
      /** State code (UF), for example SP or RJ */
      uf: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ibpt-version': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/igpm-latest': {
    input: {
      /** Number of latest values */
      limit: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/igpm-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/igpm-range': {
    input: {
      /** Start date in YYYY-MM-DD format */
      initial_date: string;
      /** End date in YYYY-MM-DD format */
      final_date: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/isbn': {
    input: {
      /** ISBN with 10 or 13 digits, with or without dashes */
      isbn: string;
      /** Comma separated providers (all when empty) */
      providers?: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ncm-get': {
    input: {
      /** NCM code */
      code: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ncm-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/ncm-search': {
    input: {
      /** Partial code or words of the description */
      search: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/pix-participants': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/rates-get': {
    input: {
      /** Rate name, for example SELIC, CDI or IPCA */
      sigla: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/rates-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/registrobr-domain': {
    input: {
      /** Domain name, for example brasilapi.com.br */
      domain: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/solar-incidence': {
    input: {
      /** State, city, municipality or CEP */
      location: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/status': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/tuss-autocomplete': {
    input: {
      /** Free search: digits match the TUSS code, text matches the name */
      q?: string;
      /** Filter by name, accent insensitive */
      name?: string;
      /** TUSS code, digits only */
      tuss?: string;
      /** Maximum number of items to return */
      limit?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/tuss-get': {
    input: {
      /** TUSS code, digits only */
      tuss: string;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/tuss-list': {
    input: {
      /** Filter by name, accent insensitive */
      name?: string;
      /** TUSS code, digits only */
      tuss?: string;
      /** Maximum number of items to return */
      limit?: number;
      /** Offset for pagination */
      offset?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/tuss-search': {
    input: {
      /** Free search: digits match the TUSS code, text matches the name */
      q?: string;
      /** Filter by name, accent insensitive */
      name?: string;
      /** TUSS code, digits only */
      tuss?: string;
      /** Match mode: prefix or exact */
      match?: 'prefix' | 'exact';
      /** Sort field: tuss or name */
      sort?: 'tuss' | 'name';
      /** Sort order: asc or desc */
      order?: 'asc' | 'desc';
      /** Comma separated fields to return, for example tuss,name */
      fields?: string;
      /** Maximum number of items to return */
      limit?: number;
      /** Offset for pagination */
      offset?: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/universities-get': {
    input: {
      /** University id */
      id: number;
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/brasilapi/universities-list': {
    input: {
      /** Request timeout in seconds */
      timeout?: number;
    };
    output: {
      /** JSON response body decoded as an object or a list */
      data: Any;
      /** HTTP status code returned by BrasilAPI */
      status: number;
    };
  };
  'fuse/pkg/cloudflare/agent-memory/forget': {
    input: {
      /** Name of the memory namespace */
      namespace: string;
      /** Whose memories these are, such as a customer id */
      profile: string;
      /** Id of the memory */
      memoryId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/agent-memory/ingest': {
    input: {
      /** Name of the memory namespace */
      namespace: string;
      /** Whose memories these are, such as a customer id */
      profile: string;
      /** Conversation to take memories from: role and content of each message */
      messages: Any[];
      /** Conversation the memory comes from */
      sessionId?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/agent-memory/list': {
    input: {
      /** Name of the memory namespace */
      namespace: string;
      /** Whose memories these are, such as a customer id */
      profile: string;
      /** Only this type: fact, event, instruction or task */
      type?: 'fact' | 'event' | 'instruction' | 'task';
      /** Only this conversation */
      sessionId?: string;
      /** Memories per page */
      limit?: number;
      /** cursor of the previous page */
      cursor?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Memories: id, type, summary, sessionId, createdAt */
      memories: Any[];
      /** Pass it to list to get the next page */
      cursor: string;
    };
  };
  'fuse/pkg/cloudflare/agent-memory/recall': {
    input: {
      /** Name of the memory namespace */
      namespace: string;
      /** Whose memories these are, such as a customer id */
      profile: string;
      /** What to look for */
      query: string;
      /** Length of the answer: short, medium or long */
      responseLength?: 'short' | 'medium' | 'long';
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Answer written from the memories */
      answer: string;
      /** Memories used: id, summary, score, sessionId */
      memories: Any[];
      /** Number of memories */
      count: number;
    };
  };
  'fuse/pkg/cloudflare/agent-memory/remember': {
    input: {
      /** Name of the memory namespace */
      namespace: string;
      /** Whose memories these are, such as a customer id */
      profile: string;
      /** What to remember */
      content: string;
      /** Conversation the memory comes from */
      sessionId?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the memory */
      memoryId: string;
      /** fact, event, instruction or task */
      type: string;
      /** Summary Cloudflare wrote */
      summary: string;
    };
  };
  'fuse/pkg/cloudflare/ai-search/chat': {
    input: {
      /** Name of the AI Search instance */
      instance: string;
      /** Namespace of the instance. Cloudflare creates one named default */
      namespace: string;
      /** Conversation: role and content of each message */
      messages: Any[];
      /** Model that writes the answer (default from the instance) */
      model?: string;
      /** Maximum passages to use */
      maxResults?: number;
      /** Filter on the metadata of the items */
      filters?: Values;
      /** Other ai_search_options, as Cloudflare's API describes */
      options?: Values;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** The answer */
      answer: string;
      /** Passages found: id, score, text, item */
      chunks: Any[];
    };
  };
  'fuse/pkg/cloudflare/ai-search/delete-item': {
    input: {
      /** Name of the AI Search instance */
      instance: string;
      /** Namespace of the instance. Cloudflare creates one named default */
      namespace: string;
      /** Id of the item, from upload */
      itemId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/ai-search/search': {
    input: {
      /** Name of the AI Search instance */
      instance: string;
      /** Namespace of the instance. Cloudflare creates one named default */
      namespace: string;
      /** What to search for */
      query: string;
      /** Maximum passages to use */
      maxResults?: number;
      /** Filter on the metadata of the items */
      filters?: Values;
      /** Other ai_search_options, as Cloudflare's API describes */
      options?: Values;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Passages found: id, score, text, item */
      chunks: Any[];
    };
  };
  'fuse/pkg/cloudflare/ai-search/upload': {
    input: {
      /** Name of the AI Search instance */
      instance: string;
      /** Namespace of the instance. Cloudflare creates one named default */
      namespace: string;
      /** Object store key of the data to send */
      file?: string;
      /** Inline text to send, used when file is not set */
      content?: string;
      /** Inline base64 to send, used when file and content are not set */
      contentBase64?: string;
      /** File name with its extension (default from file) */
      name?: string;
      /** Metadata to filter searches by */
      metadata?: Values;
      /** Wait until the file can be searched (default false) */
      wait?: boolean;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the item */
      itemId: string;
      /** queued, running, completed, error, skipped or outdated */
      status: string;
    };
  };
  'fuse/pkg/cloudflare/ai/embed': {
    input: {
      /** Texts to turn into vectors */
      texts: string[];
      /** Embedding model (default @cf/baai/bge-m3) */
      model?: string;
      /** AI Gateway to send the call through */
      gatewayId?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** One vector per text, in the same order */
      vectors: Any[];
      /** Number of vectors and their size */
      shape: Any[];
    };
  };
  'fuse/pkg/cloudflare/ai/run': {
    input: {
      /** Model id, such as @cf/openai/gpt-oss-120b */
      model: string;
      /** Input of the model, as its page in Cloudflare's catalog describes */
      input?: Values;
      /** Object store key of a file to add to the input as base64 */
      inputFile?: string;
      /** Name of the model input that takes the file, such as audio or image */
      inputFileField?: string;
      /** AI Gateway to send the call through */
      gatewayId?: string;
      /** Object store key to save an image or audio answer to */
      file?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Answer of the model, when it is not a file */
      result: Any;
      /** Object store key the content was saved to */
      file: string;
      /** The content as text, when no file was given and it is UTF-8 */
      content: string;
      /** The content as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/ai/to-markdown': {
    input: {
      /** Object store key of the data to send */
      file?: string;
      /** Inline text to send, used when file is not set */
      content?: string;
      /** Inline base64 to send, used when file and content are not set */
      contentBase64?: string;
      /** File name with its extension, which tells the format (default from file) */
      name?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** The file as Markdown */
      markdown: string;
      /** Estimated tokens of the Markdown */
      tokens: number;
      /** Content type Cloudflare found */
      contentType: string;
    };
  };
  'fuse/pkg/cloudflare/ai/web-search': {
    input: {
      /** What to search for */
      query: string;
      /** Results to return, 1 to 10 */
      limit?: number;
      /** AI Gateway to send the search through (default default) */
      gatewayId?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Results: title, url, description, lastModifiedDate */
      items: Any[];
    };
  };
  'fuse/pkg/cloudflare/analytics/graphql': {
    input: {
      /** GraphQL query on Cloudflare's analytics */
      query: string;
      /** Variables of the query */
      variables?: Values;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Answer of the query */
      data: Values;
    };
  };
  'fuse/pkg/cloudflare/analytics/sql': {
    input: {
      /** Query on Workers Analytics Engine datasets */
      sql: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Rows, one object each */
      rows: Any[];
      /** Columns: name and type */
      columns: Any[];
      /** Number of rows */
      count: number;
    };
  };
  'fuse/pkg/cloudflare/api/request': {
    input: {
      /** GET, POST, PUT, PATCH or DELETE (default GET) */
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      /** Path of the API, such as /accounts/{accountId}/pages/projects */
      path: string;
      /** Query parameters */
      query?: Values;
      /** Body, sent as JSON */
      body?: Any;
      /** Object store key to save the answer to, for files */
      file?: string;
      /** Cloudflare account id, needed when the path has {accountId} */
      accountId?: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** result of the answer, or the whole answer when it has none */
      result: Any;
      /** Paging of the answer: page, per_page, total_count, cursor */
      resultInfo: Values;
      /** Object store key the content was saved to */
      file: string;
      /** The content as text, when no file was given and it is UTF-8 */
      content: string;
      /** The content as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/basin-sql/query': {
    input: {
      /** R2 bucket of the catalog */
      bucket: string;
      /** Query to run on the Iceberg tables */
      sql: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Answer of Basin SQL, as Cloudflare returns it */
      response: Values;
    };
  };
  'fuse/pkg/cloudflare/browser/accessibility-tree': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Accessibility tree of the page: role, name, children */
      tree: Values;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/content': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** HTML of the page after its scripts ran */
      html: string;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/crawl-cancel': {
    input: {
      /** Id of the crawl, from crawl-start */
      jobId: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** True when the crawl was cancelled */
      cancelled: boolean;
    };
  };
  'fuse/pkg/cloudflare/browser/crawl-get': {
    input: {
      /** Id of the crawl, from crawl-start */
      jobId: string;
      /** Most pages to return */
      limit?: number;
      /** Where to go on from, from the last call */
      cursor?: string;
      /** Only pages with this status, such as completed */
      status?: string;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** running, completed, errored or cancelled_* */
      status: string;
      /** True while the crawl is not finished */
      running: boolean;
      /** Pages: url, status, html, markdown, json, metadata */
      records: Any[];
      /** Number of pages returned */
      count: number;
      /** Set when there are more pages to get */
      cursor: string;
      /** Pages found */
      total: number;
      /** Pages done */
      finished: number;
      /** Browser time the crawl used */
      browserSecondsUsed: number;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/crawl-start': {
    input: {
      /** Address to start from */
      url: string;
      /** Most pages to visit (default 10) */
      limit?: number;
      /** How many links away from the first page to go */
      depth?: number;
      /** html, markdown or json (default html) */
      formats?: Any[];
      /** False reads pages without a browser */
      render?: boolean;
      /** Where pages come from: all, sitemaps or links (default all) */
      source?: 'all' | 'sitemaps' | 'links';
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the crawl, for crawl-get */
      jobId: string;
    };
  };
  'fuse/pkg/cloudflare/browser/json': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** What to read from the page */
      prompt?: string;
      /** JSON Schema of the data to return */
      schema?: Values;
      /** Model to use, as provider/model (default a Workers AI model, charged by Cloudflare) */
      model?: string;
      /** API key of the model's provider. Map it from a credential */
      modelKey?: string;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Data a model read from the page */
      data: Any;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/links': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** Only links a person can see (default false) */
      visibleOnly?: boolean;
      /** Leave out links to other sites (default false) */
      excludeExternal?: boolean;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Addresses of the links */
      links: Any[];
      /** Number of items */
      count: number;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/markdown': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** The page as Markdown */
      markdown: string;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/pdf': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** Paper size: a4, letter, legal and others (default letter) */
      format?: string;
      /** Landscape pages (default false) */
      landscape?: boolean;
      /** Print background colors and images */
      printBackground?: boolean;
      /** Margins: {top, right, bottom, left}, such as 1cm */
      margin?: Values;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Object store key the file was saved to */
      file: string;
      /** The file as base64, when no file key was given */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/run': {
    input: {
      /** Steps to run in order, the same as in the browser worker: {action, url, selector, value, key, fields, fullPage, name}. Actions: goto, click, fill, press, waitFor, text, html, extract, screenshot. The first is goto */
      steps: Any[];
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Milliseconds each step may wait for the page (default 30000) */
      stepTimeout?: number;
      /** Milliseconds for all the steps, at most 120000 (default 60000) */
      timeout?: number;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Address of the page after the last step */
      url: string;
      /** Title of the page after the last step */
      title: string;
      /** Results of the steps that read the page, by step name or action */
      results: Values;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/scrape': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** CSS selectors of the elements to read */
      selectors: Any[];
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** One item for each selector: {selector, results} with text, html, attributes, position and size */
      elements: Any[];
      /** Number of items */
      count: number;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/screenshot': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** The whole page instead of the visible part (default false) */
      fullPage?: boolean;
      /** Only this element */
      selector?: string;
      /** png, jpeg or webp (default png) */
      type?: 'png' | 'jpeg' | 'webp';
      /** 0 to 100, for jpeg and webp */
      quality?: number;
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Object store key the file was saved to */
      file: string;
      /** The file as base64, when no file key was given */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/script': {
    input: {
      /** Playwright code: async ({ page, context, browser }) => { ... }. What it returns is the result */
      code: string;
      /** Milliseconds for the script, at most 120000 (default 60000) */
      timeout?: number;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** What the script returned */
      result: Any;
      /** What the script returned, as base64, when it returned bytes */
      contentBase64: string;
      /** Content type, when the script returned bytes */
      contentType: string;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/browser/snapshot': {
    input: {
      /** Address of the page */
      url?: string;
      /** HTML to open instead of an address */
      html?: string;
      /** What to return from one visit: content, screenshot, markdown, accessibilityTree, pdf, links, scrape, json (default content and screenshot) */
      formats?: Any[];
      /** When the page counts as open: load, domcontentloaded, networkidle0 or networkidle2 (default domcontentloaded) */
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
      /** Wait until this CSS selector is on the page */
      waitForSelector?: string;
      /** Milliseconds to wait after the page opened */
      waitForTimeout?: number;
      /** Milliseconds the page may take to open */
      timeout?: number;
      /** User agent of the browser */
      userAgent?: string;
      /** Page size: {width, height} */
      viewport?: Values;
      /** Extra HTTP headers for the page's requests */
      headers?: Values;
      /** Cookies to set: {name, value, domain or url} */
      cookies?: Any[];
      /** User for HTTP basic authentication on the page */
      username?: string;
      /** Password for HTTP basic authentication. Map it from a credential */
      password?: string;
      /** Seconds Cloudflare may answer from its cache (default 5, 0 turns it off) */
      cacheTtl?: number;
      /** Any other field of the Cloudflare API for this call */
      options?: Values;
      /** Object store key to save the result to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id. Map it from a credential */
      accountId: string;
      /** API token with the permission Browser Rendering - Edit. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** One field for each format. Files are base64 */
      snapshot: Values;
      /** Object store key the result was saved to, instead of being returned */
      file: string;
      /** Size of the result in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/cache/purge': {
    input: {
      /** Id of the zone (the domain) */
      zoneId: string;
      /** Addresses to clear */
      urls?: string[];
      /** Cache tags to clear */
      tags?: string[];
      /** Host names to clear */
      hosts?: string[];
      /** Address prefixes to clear, such as www.example.com/blog */
      prefixes?: string[];
      /** Clear the whole zone */
      everything?: boolean;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/d1/batch': {
    input: {
      /** Id of the D1 database */
      databaseId: string;
      /** Statements to run in order, each with sql and params */
      statements: Any[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** One entry per statement: results, meta, success */
      results: Any[];
    };
  };
  'fuse/pkg/cloudflare/d1/query': {
    input: {
      /** Id of the D1 database */
      databaseId: string;
      /** SQL to run, with ? where a value goes */
      sql: string;
      /** Values for each ?, in order */
      params?: Any[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Rows, one object each */
      rows: Any[];
      /** What the statement did: changes, last_row_id, rows_read, rows_written, duration */
      meta: Values;
    };
  };
  'fuse/pkg/cloudflare/dns/create': {
    input: {
      /** Id of the zone (the domain) */
      zoneId: string;
      /** Record type, such as A, CNAME, TXT or MX */
      type: string;
      /** Full name, such as www.example.com */
      name: string;
      /** Value of the record */
      content: string;
      /** Seconds to cache the record. 1 lets Cloudflare choose (default) */
      ttl?: number;
      /** Send the traffic through Cloudflare (default false) */
      proxied?: boolean;
      /** Priority, for MX records */
      priority?: number;
      /** Note kept with the record */
      comment?: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the record */
      recordId: string;
      /** The record, as Cloudflare describes it */
      record: Values;
    };
  };
  'fuse/pkg/cloudflare/dns/delete': {
    input: {
      /** Id of the zone (the domain) */
      zoneId: string;
      /** Id of the record, from list */
      recordId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/dns/list': {
    input: {
      /** Id of the zone (the domain) */
      zoneId: string;
      /** Only this full name */
      name?: string;
      /** Only this type */
      type?: string;
      /** Only this value */
      content?: string;
      /** Page number (default 1) */
      page?: number;
      /** Records per page (default 100) */
      limit?: number;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Records: id, type, name, content, ttl, proxied */
      records: Any[];
      /** Records in this page */
      count: number;
      /** Records that match */
      total: number;
    };
  };
  'fuse/pkg/cloudflare/dns/update': {
    input: {
      /** Id of the zone (the domain) */
      zoneId: string;
      /** Id of the record, from list */
      recordId: string;
      /** Record type, such as A, CNAME, TXT or MX */
      type?: string;
      /** Full name, such as www.example.com */
      name?: string;
      /** Value of the record */
      content?: string;
      /** Seconds to cache the record. 1 lets Cloudflare choose (default) */
      ttl?: number;
      /** Send the traffic through Cloudflare (default false) */
      proxied?: boolean;
      /** Priority, for MX records */
      priority?: number;
      /** Note kept with the record */
      comment?: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the record */
      recordId: string;
      /** The record, as Cloudflare describes it */
      record: Values;
    };
  };
  'fuse/pkg/cloudflare/flagship/evaluate': {
    input: {
      /** Id of the Flagship app */
      appId: string;
      /** Key of the flag */
      flag: string;
      /** What the rules look at, such as targetingKey, plan or country */
      context?: Values;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Value of the flag */
      value: Any;
      /** Name of the variant */
      variant: string;
      /** Why this value: STATIC, TARGETING_MATCH, SPLIT, DEFAULT or DISABLED */
      reason: string;
    };
  };
  'fuse/pkg/cloudflare/images/delete': {
    input: {
      /** Id of the image */
      imageId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/images/direct-upload': {
    input: {
      /** When the URL stops working (RFC 3339, 2 minutes to 6 hours from now) */
      expiry?: string;
      /** Id to give the image (default one Cloudflare makes) */
      id?: string;
      /** Metadata kept with the image */
      metadata?: Values;
      /** Only serve the image through signed URLs (default false) */
      requireSignedUrls?: boolean;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id the image will have */
      imageId: string;
      /** One-time URL that takes the file in a form, with no API token */
      uploadUrl: string;
    };
  };
  'fuse/pkg/cloudflare/images/download': {
    input: {
      /** Id of the image */
      imageId: string;
      /** Object store key to save the content to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Object store key the content was saved to */
      file: string;
      /** The content as text, when no file was given and it is UTF-8 */
      content: string;
      /** The content as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/images/get': {
    input: {
      /** Id of the image */
      imageId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the image */
      imageId: string;
      /** URLs of the image, one per variant */
      variants: string[];
      /** File name */
      name: string;
      /** When it was uploaded (RFC 3339) */
      uploaded: string;
    };
  };
  'fuse/pkg/cloudflare/images/list': {
    input: {
      /** Images per page, up to 1000 */
      limit?: number;
      /** cursor of the previous page */
      cursor?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Images: id, filename, uploaded, variants */
      images: Any[];
      /** Pass it to list to get the next page. Empty on the last page */
      cursor: string;
    };
  };
  'fuse/pkg/cloudflare/images/upload': {
    input: {
      /** Address of the image, instead of a file */
      url?: string;
      /** Object store key of the data to send */
      file?: string;
      /** Inline text to send, used when file is not set */
      content?: string;
      /** Inline base64 to send, used when file and content are not set */
      contentBase64?: string;
      /** File name (default from file) */
      name?: string;
      /** Id to give the image (default one Cloudflare makes) */
      id?: string;
      /** Metadata kept with the image */
      metadata?: Values;
      /** Only serve the image through signed URLs (default false) */
      requireSignedUrls?: boolean;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the image */
      imageId: string;
      /** URLs of the image, one per variant */
      variants: string[];
      /** File name */
      name: string;
      /** When it was uploaded (RFC 3339) */
      uploaded: string;
    };
  };
  'fuse/pkg/cloudflare/k2/send': {
    input: {
      /** Id of the stream, the first part of its endpoint */
      streamId: string;
      /** Records to add: text is stored as is, anything else as JSON */
      records: Any[];
      /** Text headers to put on every record */
      headers?: Values;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/kv/delete': {
    input: {
      /** Id of the KV namespace */
      namespaceId: string;
      /** Key */
      key: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/kv/get': {
    input: {
      /** Id of the KV namespace */
      namespaceId: string;
      /** Key */
      key: string;
      /** Object store key to save the content to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** False when the key does not exist */
      found: boolean;
      /** Object store key the content was saved to */
      file: string;
      /** The content as text, when no file was given and it is UTF-8 */
      content: string;
      /** The content as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/kv/list': {
    input: {
      /** Id of the KV namespace */
      namespaceId: string;
      /** Only keys that start with this prefix */
      prefix?: string;
      /** Maximum keys to return, 10 to 1000 (default 1000) */
      limit?: number;
      /** cursor of the previous page */
      cursor?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Keys: name, expiration, metadata */
      keys: Any[];
      /** Number of keys returned */
      count: number;
      /** Pass it to list to get the next page. Empty on the last page */
      cursor: string;
    };
  };
  'fuse/pkg/cloudflare/kv/put': {
    input: {
      /** Id of the KV namespace */
      namespaceId: string;
      /** Key */
      key: string;
      /** Value: text is stored as is, anything else as JSON */
      value?: Any;
      /** Object store key of the value, used when value is not set */
      file?: string;
      /** Metadata kept with the key and returned by list */
      metadata?: Values;
      /** Seconds until the key expires (at least 60) */
      expirationTtl?: number;
      /** Unix time in seconds when the key expires */
      expiration?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/pipelines/send': {
    input: {
      /** Id of the stream, the first part of its HTTP endpoint */
      streamId: string;
      /** Records to add, one object each */
      records: Any[];
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/queues/ack': {
    input: {
      /** Id of the queue */
      queueId: string;
      /** Lease ids of the messages that are done */
      leaseIds?: string[];
      /** Lease ids of the messages to deliver again */
      retryLeaseIds?: string[];
      /** Seconds to wait before the messages to retry can be read */
      retryDelaySeconds?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Messages acknowledged */
      acked: number;
      /** Messages that will be delivered again */
      retried: number;
    };
  };
  'fuse/pkg/cloudflare/queues/pull': {
    input: {
      /** Id of the queue */
      queueId: string;
      /** Maximum messages to return, up to 100 (default 5) */
      batchSize?: number;
      /** Milliseconds the messages stay hidden from other readers (default 30000) */
      visibilityTimeoutMs?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Messages: id, body, contentType, attempts, timestampMs, leaseId */
      messages: Any[];
      /** Number of messages returned */
      count: number;
      /** Lease ids of the messages, for ack */
      leaseIds: string[];
      /** Messages in the queue that were not acknowledged */
      backlog: number;
    };
  };
  'fuse/pkg/cloudflare/queues/send': {
    input: {
      /** Id of the queue */
      queueId: string;
      /** Message: text is sent as text, anything else as JSON */
      body: Any;
      /** Seconds to wait before the message can be read */
      delaySeconds?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/queues/send-batch': {
    input: {
      /** Id of the queue */
      queueId: string;
      /** Messages: text is sent as text, anything else as JSON (at most 100) */
      messages: Any[];
      /** Seconds to wait before the message can be read */
      delaySeconds?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/r2/delete': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token with R2 permission. Map it from a credential */
      apiToken?: string;
      /** Access key id of an R2 token, with secretAccessKey instead of apiToken */
      accessKeyId?: string;
      /** Secret access key of an R2 token. Map it from a credential */
      secretAccessKey?: string;
      /** Jurisdiction of the bucket, when it was created with one: eu, us or fedramp */
      jurisdiction?: 'eu' | 'us' | 'fedramp';
    };
    output: {
      /** Object key deleted */
      key: string;
    };
  };
  'fuse/pkg/cloudflare/r2/get': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key to save the object to. When empty the object is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token with R2 permission. Map it from a credential */
      apiToken?: string;
      /** Access key id of an R2 token, with secretAccessKey instead of apiToken */
      accessKeyId?: string;
      /** Secret access key of an R2 token. Map it from a credential */
      secretAccessKey?: string;
      /** Jurisdiction of the bucket, when it was created with one: eu, us or fedramp */
      jurisdiction?: 'eu' | 'us' | 'fedramp';
    };
    output: {
      /** Object store key the object was saved to */
      file: string;
      /** The object as text, when no file was given and it is UTF-8 */
      content: string;
      /** The object as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/r2/list': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Only keys that start with this prefix */
      prefix?: string;
      /** Maximum objects to return (default 1000) */
      limit?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token with R2 permission. Map it from a credential */
      apiToken?: string;
      /** Access key id of an R2 token, with secretAccessKey instead of apiToken */
      accessKeyId?: string;
      /** Secret access key of an R2 token. Map it from a credential */
      secretAccessKey?: string;
      /** Jurisdiction of the bucket, when it was created with one: eu, us or fedramp */
      jurisdiction?: 'eu' | 'us' | 'fedramp';
    };
    output: {
      /** Objects: key, size, updated, contentType, etag */
      objects: Any[];
      /** Number of objects returned */
      count: number;
      /** True when there are more objects than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/cloudflare/r2/put': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Content type (default application/octet-stream) */
      contentType?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token with R2 permission. Map it from a credential */
      apiToken?: string;
      /** Access key id of an R2 token, with secretAccessKey instead of apiToken */
      accessKeyId?: string;
      /** Secret access key of an R2 token. Map it from a credential */
      secretAccessKey?: string;
      /** Jurisdiction of the bucket, when it was created with one: eu, us or fedramp */
      jurisdiction?: 'eu' | 'us' | 'fedramp';
    };
    output: {
      /** Object key written */
      key: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/r2/signed-url': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** GET to download or PUT to upload (default GET) */
      method?: 'GET' | 'PUT';
      /** Seconds the URL stays valid (default 900, max 604800) */
      expiresIn?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token with R2 permission. Map it from a credential */
      apiToken?: string;
      /** Access key id of an R2 token, with secretAccessKey instead of apiToken */
      accessKeyId?: string;
      /** Secret access key of an R2 token. Map it from a credential */
      secretAccessKey?: string;
      /** Jurisdiction of the bucket, when it was created with one: eu, us or fedramp */
      jurisdiction?: 'eu' | 'us' | 'fedramp';
    };
    output: {
      /** The signed URL */
      url: string;
      /** HTTP method the URL allows */
      method: string;
      /** When the URL expires (RFC 3339) */
      expiresAt: string;
    };
  };
  'fuse/pkg/cloudflare/stream/delete': {
    input: {
      /** Id of the video */
      videoId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/stream/direct-upload': {
    input: {
      /** Longest video it accepts, in seconds */
      maxDurationSeconds: number;
      /** When the URL stops working (RFC 3339) */
      expiry?: string;
      /** Metadata kept with the video. name is its title */
      metadata?: Values;
      /** Only play the video through signed URLs (default false) */
      requireSignedUrls?: boolean;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id the video will have */
      videoId: string;
      /** One-time URL that takes the file in a form, with no API token */
      uploadUrl: string;
    };
  };
  'fuse/pkg/cloudflare/stream/get': {
    input: {
      /** Id of the video */
      videoId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the video */
      videoId: string;
      /** Where the encoding is: state, pctComplete, errorReasonText */
      status: Values;
      /** True when the video can be played */
      ready: boolean;
      /** Addresses of the video: hls and dash */
      playback: Values;
      /** Page that plays the video */
      preview: string;
      /** Address of a still image */
      thumbnail: string;
      /** Length in seconds, -1 until it is known */
      duration: number;
    };
  };
  'fuse/pkg/cloudflare/stream/list': {
    input: {
      /** Only videos with this text in the name */
      search?: string;
      /** Only videos in this state, such as ready or error */
      status?: string;
      /** Maximum videos to return */
      limit?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Videos, as Cloudflare describes them: uid, meta, status, playback, duration */
      videos: Any[];
    };
  };
  'fuse/pkg/cloudflare/stream/upload-from-url': {
    input: {
      /** Address of the video. Cloudflare must be able to download it */
      url: string;
      /** Metadata kept with the video. name is its title */
      metadata?: Values;
      /** Only play the video through signed URLs (default false) */
      requireSignedUrls?: boolean;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the video */
      videoId: string;
      /** Where the encoding is: state, pctComplete, errorReasonText */
      status: Values;
      /** True when the video can be played */
      ready: boolean;
      /** Addresses of the video: hls and dash */
      playback: Values;
      /** Page that plays the video */
      preview: string;
      /** Address of a still image */
      thumbnail: string;
      /** Length in seconds, -1 until it is known */
      duration: number;
    };
  };
  'fuse/pkg/cloudflare/turnstile/verify': {
    input: {
      /** Secret key of the widget. Map it from a credential */
      secretKey: string;
      /** Token the form sent in cf-turnstile-response */
      token: string;
      /** Address of the visitor */
      remoteIp?: string;
      /** UUID that lets the same token be checked again after a failure */
      idempotencyKey?: string;
    };
    output: {
      /** True when the visitor passed */
      valid: boolean;
      /** Why the token was refused */
      errors: string[];
      /** Site where the visitor solved it */
      hostname: string;
      /** Action the widget was given */
      action: string;
      /** When it was solved */
      solvedAt: string;
    };
  };
  'fuse/pkg/cloudflare/url-scanner/result': {
    input: {
      /** Id of the scan */
      scanId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** False while the scan is running, and for an id that does not exist */
      ready: boolean;
      /** True when Cloudflare found the page malicious */
      malicious: boolean;
      /** Verdicts, with categories and tags */
      verdicts: Values;
      /** The page: url, domain, country, ip, status */
      page: Values;
      /** Addresses, domains, IPs and hashes the page used */
      lists: Values;
      /** Counts of requests and data */
      stats: Values;
    };
  };
  'fuse/pkg/cloudflare/url-scanner/scan': {
    input: {
      /** Address to scan */
      url: string;
      /** Unlisted, or Public to show the scan in Cloudflare's public listings (default Unlisted) */
      visibility?: 'Unlisted' | 'Public';
      /** Country to scan from, as two letters */
      country?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the scan. It takes some seconds to finish */
      scanId: string;
      /** Page with the report */
      page: string;
    };
  };
  'fuse/pkg/cloudflare/url-scanner/screenshot': {
    input: {
      /** Id of the scan */
      scanId: string;
      /** desktop, mobile or tablet (default desktop) */
      resolution?: 'desktop' | 'mobile' | 'tablet';
      /** Object store key to save the content to. When empty it is returned inline (up to 1 MiB) */
      file?: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Object store key the content was saved to */
      file: string;
      /** The content as text, when no file was given and it is UTF-8 */
      content: string;
      /** The content as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/cloudflare/url-scanner/search': {
    input: {
      /** Search, such as page.domain:example.com */
      query: string;
      /** Maximum scans to return */
      limit?: number;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Scans: _id, page, task, stats, verdicts */
      scans: Any[];
    };
  };
  'fuse/pkg/cloudflare/vectorize/delete': {
    input: {
      /** Name of the Vectorize index */
      index: string;
      /** Vector ids */
      ids: string[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the change. Vectorize applies it a few seconds later */
      mutationId: string;
    };
  };
  'fuse/pkg/cloudflare/vectorize/get': {
    input: {
      /** Name of the Vectorize index */
      index: string;
      /** Vector ids */
      ids: string[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Vectors: id, values, metadata, namespace */
      vectors: Any[];
    };
  };
  'fuse/pkg/cloudflare/vectorize/insert': {
    input: {
      /** Name of the Vectorize index */
      index: string;
      /** Vectors: id, values, and optional metadata and namespace */
      vectors: Any[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the change. Vectorize applies it a few seconds later */
      mutationId: string;
    };
  };
  'fuse/pkg/cloudflare/vectorize/query': {
    input: {
      /** Name of the Vectorize index */
      index: string;
      /** Vector to compare with */
      vector: Any[];
      /** Matches to return (default 5) */
      topK?: number;
      /** Filter on indexed metadata */
      filter?: Values;
      /** Return the values of each match (default false) */
      returnValues?: boolean;
      /** Metadata to return: none, indexed or all (default none) */
      returnMetadata?: 'none' | 'indexed' | 'all';
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Matches, best first: id, score, metadata, namespace, values */
      matches: Any[];
      /** Number of matches */
      count: number;
    };
  };
  'fuse/pkg/cloudflare/vectorize/upsert': {
    input: {
      /** Name of the Vectorize index */
      index: string;
      /** Vectors: id, values, and optional metadata and namespace */
      vectors: Any[];
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the change. Vectorize applies it a few seconds later */
      mutationId: string;
    };
  };
  'fuse/pkg/cloudflare/workflows/send-event': {
    input: {
      /** Name of the Cloudflare workflow */
      workflow: string;
      /** Id of the instance */
      instanceId: string;
      /** Type the workflow waits for */
      eventType: string;
      /** Data of the event */
      payload?: Values;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {};
  };
  'fuse/pkg/cloudflare/workflows/set-status': {
    input: {
      /** Name of the Cloudflare workflow */
      workflow: string;
      /** Id of the instance */
      instanceId: string;
      /** pause, resume, terminate or restart */
      action: 'pause' | 'resume' | 'terminate' | 'restart';
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Status after the change */
      status: string;
    };
  };
  'fuse/pkg/cloudflare/workflows/start': {
    input: {
      /** Name of the Cloudflare workflow */
      workflow: string;
      /** Id to give the instance. Set it so that a node that runs again does not start a second one */
      instanceId?: string;
      /** Event the workflow receives, sent as JSON */
      params?: Any;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** Id of the instance */
      instanceId: string;
      /** queued, running, paused, waiting, errored, terminated or complete */
      status: string;
    };
  };
  'fuse/pkg/cloudflare/workflows/status': {
    input: {
      /** Name of the Cloudflare workflow */
      workflow: string;
      /** Id of the instance */
      instanceId: string;
      /** Cloudflare account id */
      accountId: string;
      /** Cloudflare API token. Map it from a credential */
      apiToken: string;
    };
    output: {
      /** queued, running, paused, waiting, errored, terminated or complete */
      status: string;
      /** What the workflow returned */
      output: Any;
      /** name and message of the error */
      error: Values;
      /** Steps that ran */
      steps: Any[];
    };
  };
  'fuse/pkg/data/aggregate': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields that form the groups. Default: one group with every item */
      groupBy?: string[];
      /** What to compute per group: a list of {op, field, as}. op is count, countDistinct, sum, avg, min, max, first, last or list. as is the name of the result, by default op_field */
      values: Any[];
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/compare': {
    input: {
      /** The list as it was */
      before: Any[];
      /** The list as it is now */
      after: Any[];
      /** Fields that identify an item, e.g. id. Each item must have its own */
      by: string[];
      /** Fields to compare. Default: every field */
      fields?: string[];
    };
    output: {
      /** Items only in after */
      added: Any[];
      /** Items only in before */
      removed: Any[];
      /** Items in both with a difference, as {before, after, fields}, where fields lists the names that differ */
      changed: Any[];
      /** Number of added items */
      addedCount: number;
      /** Number of removed items */
      removedCount: number;
      /** Number of changed items */
      changedCount: number;
      /** Number of items without a difference */
      sameCount: number;
    };
  };
  'fuse/pkg/data/concat': {
    input: {
      /** First list */
      first?: Any[];
      /** Second list, added after the first */
      second?: Any[];
      /** Instead of first and second: a list of lists, e.g. the results of system/foreach */
      lists?: Any[];
      /** Instead of lists: a list of rowsFile outputs, to put large sets of rows one after the other */
      rowsFiles?: Any[];
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/convert': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields to convert: a list of {field, type}. type is string, int, number, bool, date (2026-12-23) or datetime (RFC 3339). Optional: decimal ("." or ",", the decimal separator of the text), format (how the date is written, e.g. DD/MM/YYYY or DD/MM/YYYY HH:mm), timezone (of a date without one, e.g. America/Sao_Paulo) and default (used when the value is missing, null or empty) */
      fields: Any[];
      /** What to do with an item that fails: fail (default) stops the node, skip leaves the item out and lists it in errors */
      onError?: 'fail' | 'skip';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** With onError skip: the first 100 items left out, as {index, error} */
      errors: Any[];
      /** With onError skip: how many items were left out */
      errorCount: number;
    };
  };
  'fuse/pkg/data/explode': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field that holds the list, e.g. products or order.products */
      field: string;
      /** Name of the field that receives each entry of the list. Default: the last part of field */
      as?: string;
      /** Put the fields of each entry directly on the new item, instead of under as. An entry field with the name of an existing one fails unless prefix is set */
      merge?: boolean;
      /** With merge: text added before the name of each entry field, e.g. product_ */
      prefix?: string;
      /** Keep items whose list is empty or missing, without an entry */
      keepEmpty?: boolean;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/fill': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields to fill where they are missing, null or empty text */
      fields: string[];
      /** value (default) writes value, previous repeats the last value before it, mean writes the average of the field */
      method?: 'value' | 'previous' | 'mean';
      /** What to write with method value */
      value?: Any;
      /** With previous and mean: fields that form the groups the value is taken from */
      groupBy?: string[];
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Number of values written */
      filled: number;
    };
  };
  'fuse/pkg/data/filter': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Condition on item, index and values. Items where it is true stay, e.g. item.total > 100 and item.status == "paid" */
      expression: string;
      /** Extra values the expressions can read as values.NAME */
      values?: Values;
      /** What to do with an item that fails: fail (default) stops the node, skip leaves the item out and lists it in errors */
      onError?: 'fail' | 'skip';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Items where the condition is false. Not returned with rowsFile or output file */
      rejected: Any[];
      /** Number of items where the condition is false */
      rejectedCount: number;
      /** With onError skip: the first 100 items left out, as {index, error} */
      errors: Any[];
      /** With onError skip: how many items were left out */
      errorCount: number;
    };
  };
  'fuse/pkg/data/join': {
    input: {
      /** First list of objects. Required without leftFile */
      left?: Any[];
      /** Second list of objects. Required without rightFile */
      right?: Any[];
      /** Instead of left: the rowsFile output of an earlier node, of any size */
      leftFile?: Values;
      /** Instead of right: the rowsFile output of an earlier node. This side is held in memory, so give the smaller one */
      rightFile?: Values;
      /** Fields that match the two lists: a field name, or {left, right} when the names differ. The text "1" and the number 1 do not match: use convert first */
      on: Any[];
      /** Which items to return: inner (default, matches only), left (every left item), right (every right item), full (every item) or anti (left items without a match) */
      type?: 'inner' | 'left' | 'right' | 'full' | 'anti';
      /** Added to the name of right fields that also exist on the left */
      rightPrefix?: string;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Left items with at least one match */
      matched: number;
      /** Left items without a match */
      leftOnly: number;
      /** Right items without a match */
      rightOnly: number;
    };
  };
  'fuse/pkg/data/map': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields of the new item, as {name: expression}. Expressions read item, index and values, e.g. {"total": "item.price * item.quantity"} */
      fields?: Values;
      /** Instead of fields: one expression whose result is the new item, e.g. item.email */
      expression?: string;
      /** With fields: keep the item's other fields. Set false to return only the fields listed */
      keep?: boolean;
      /** Extra values the expressions can read as values.NAME */
      values?: Values;
      /** What to do with an item that fails: fail (default) stops the node, skip leaves the item out and lists it in errors */
      onError?: 'fail' | 'skip';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** With onError skip: the first 100 items left out, as {index, error} */
      errors: Any[];
      /** With onError skip: how many items were left out */
      errorCount: number;
    };
  };
  'fuse/pkg/data/merge': {
    input: {
      /** First object */
      first?: Values;
      /** Second object. Its fields win over those of the first */
      second?: Values;
      /** Instead of first and second: a list of objects, where later ones win */
      objects?: Any[];
      /** deep (default) also merges objects inside objects, shallow replaces them. Lists are always replaced */
      mode?: 'deep' | 'shallow';
      /** Ignore null fields, so they do not erase an earlier value */
      skipNull?: boolean;
    };
    output: {
      /** The merged object */
      result: Values;
    };
  };
  'fuse/pkg/data/model': {
    input: {
      /** Name of the data model, e.g. customer for its latest version or customer@2 for one version */
      dataModel: string;
    };
    output: {
      /** The JSON Schema of the model, e.g. for the jsonSchema input of ai/extract */
      schema: Values;
      /** Name of the model */
      name: string;
      /** Version of the model */
      version: number;
    };
  };
  'fuse/pkg/data/pick': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields to keep. address.city reads a nested field and is written as city. Default: every field */
      fields?: string[];
      /** Fields to remove, instead of fields */
      omit?: string[];
      /** New names, as {field: newName} */
      rename?: Values;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/pivot': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields that identify a row of the result */
      groupBy: string[];
      /** Field whose values become the names of the new columns, e.g. month */
      column: string;
      /** Field to compute in each cell. Not needed for count */
      field?: string;
      /** What to compute: sum (default), count, countDistinct, avg, min, max, first, last or list */
      op?: 'sum' | 'count' | 'countDistinct' | 'avg' | 'min' | 'max' | 'first' | 'last' | 'list';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** The new columns, in order of first appearance */
      columns: string[];
    };
  };
  'fuse/pkg/data/sample': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** How many items to take. They keep their order */
      size?: number;
      /** Another number gives another sample. The same one always gives the same sample */
      seed?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/slice': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** How many items to leave out at the start */
      offset?: number;
      /** How many items to return after that. Default: all */
      limit?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/sort': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields to sort by, first one first: a field name, or {field, order} with order asc (default) or desc. Not needed when the items are plain values */
      by?: Any[];
      /** asc (default) or desc, for the fields in by that do not set their own */
      order?: 'asc' | 'desc';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/transform': {
    input: {
      /** The data to transform: an object, a list or a single value */
      data: Any;
      /** Fields of the result, as {name: expression}. Expressions read data and values, e.g. {"count": "len(data.orders)"} */
      fields?: Values;
      /** Instead of fields: one expression that gives the result, e.g. groupBy(data, .city) */
      expression?: string;
      /** Extra values the expressions can read as values.NAME */
      values?: Values;
    };
    output: {
      /** The result of expression, or an object with one entry per field */
      result: Any;
    };
  };
  'fuse/pkg/data/unique': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields that make an item the same as another. Default: the whole item */
      by?: string[];
      /** Which of the repeated items stays: first (default) or last */
      keep?: 'first' | 'last';
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Items left out. Not returned with rowsFile or output file */
      duplicates: Any[];
      /** Number of items left out */
      duplicateCount: number;
    };
  };
  'fuse/pkg/data/unpivot': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Columns that become rows, e.g. jan, feb, mar */
      fields: string[];
      /** Field that receives the name of the column */
      nameAs?: string;
      /** Field that receives its value */
      valueAs?: string;
      /** Also write a row for a missing or null value */
      keepNull?: boolean;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/data/validate': {
    input: {
      /** Name of the data model, e.g. customer for its latest version or customer@2 for one version */
      dataModel: string;
      /** A list whose items must each fit the model. Give items or data */
      items?: Any[];
      /** One value that must fit the model, usually an object */
      data?: Any;
      /** First turn flat rows into the objects of the model: address.city goes into address, and text is read as the type of its field. Off by default, so a value of the wrong type is an error */
      shape?: boolean;
      /** What to do with an item that fails: fail (default) stops the node, skip leaves the item out and lists it in errors */
      onError?: 'fail' | 'skip';
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With data: the value */
      result: Any;
      /** With onError skip: the first 100 items left out, as {index, error} */
      errors: Any[];
      /** With onError skip: how many items were left out */
      errorCount: number;
    };
  };
  'fuse/pkg/data/window': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields that form the groups. Each group starts again. Default: one group with every item */
      groupBy?: string[];
      /** What to add to each item, in the order the items come (use sort first): a list of {op, field, size, as}. op is rowNumber, previous, change, percentChange, cumulativeSum, movingSum, movingAvg, movingMin or movingMax. size is how many items back previous, change and percentChange look (default 1), or how many items a moving op covers, with the current one. as is the name of the result, by default op_field */
      values: Any[];
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/debug/fail': {
    input: {
      /** Number of times to fail before succeeding */
      failCount: number;
      /** The error of the step when it fails, also shown in failure notices, and part of the result */
      message?: string;
    };
    output: {
      /** Result message after succeeding */
      result: string;
    };
  };
  'fuse/pkg/debug/nil': {
    input: {};
    output: {};
  };
  'fuse/pkg/debug/print': {
    input: {
      message?: string;
    } & Values;
    output: {};
  };
  'fuse/pkg/document/to-docx': {
    input: {
      /** The text, in Markdown. It is also a template: {{.client}}, {{range .items}}...{{end}} */
      markdown?: string;
      /** Object store key of a Markdown file, used when markdown is not set */
      template?: string;
      /** Values for the {{...}} parts. One that is missing fails the node */
      data?: Values;
      /** Object store key to write the file to. When empty it is returned inline, up to 1 MiB */
      output?: string;
      /** Title in the file's properties (default the first heading) */
      title?: string;
      /** Author in the file's properties */
      author?: string;
      /** Text at the bottom of each page */
      footer?: string;
      /** Number the pages */
      pageNumbers?: boolean;
      /** a4 or letter */
      pageSize?: 'a4' | 'letter';
      /** Turn the page sideways */
      landscape?: boolean;
      /** Text at the top of each page */
      header?: string;
    };
    output: {
      /** Key the file was written to, when output is set */
      file: string;
      /** The file as base64, when output is not set */
      contentBase64: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/document/to-pdf': {
    input: {
      /** The text, in Markdown. It is also a template: {{.client}}, {{range .items}}...{{end}} */
      markdown?: string;
      /** Object store key of a Markdown file, used when markdown is not set */
      template?: string;
      /** Values for the {{...}} parts. One that is missing fails the node */
      data?: Values;
      /** Object store key to write the file to. When empty it is returned inline, up to 1 MiB */
      output?: string;
      /** Title in the file's properties (default the first heading) */
      title?: string;
      /** Author in the file's properties */
      author?: string;
      /** Text at the bottom of each page */
      footer?: string;
      /** Number the pages */
      pageNumbers?: boolean;
      /** a4 or letter */
      pageSize?: 'a4' | 'letter';
      /** Turn the page sideways */
      landscape?: boolean;
      /** Text at the top of each page */
      header?: string;
    };
    output: {
      /** Key the file was written to, when output is set */
      file: string;
      /** The file as base64, when output is not set */
      contentBase64: string;
      /** Size in bytes */
      size: number;
      /** Letters the PDF fonts do not have, written as ? */
      missingCharacters: string;
    };
  };
  'fuse/pkg/document/to-pptx': {
    input: {
      /** The text, in Markdown. It is also a template: {{.client}}, {{range .items}}...{{end}} */
      markdown?: string;
      /** Object store key of a Markdown file, used when markdown is not set */
      template?: string;
      /** Values for the {{...}} parts. One that is missing fails the node */
      data?: Values;
      /** Object store key to write the file to. When empty it is returned inline, up to 1 MiB */
      output?: string;
      /** Title in the file's properties (default the first heading) */
      title?: string;
      /** Author in the file's properties */
      author?: string;
      /** Text at the bottom of each page */
      footer?: string;
      /** Number the pages */
      pageNumbers?: boolean;
    };
    output: {
      /** Key the file was written to, when output is set */
      file: string;
      /** The file as base64, when output is not set */
      contentBase64: string;
      /** Size in bytes */
      size: number;
      /** Slides in the file */
      slides: number;
    };
  };
  'fuse/pkg/elevenlabs/music': {
    input: {
      /** API key from the ElevenLabs settings. Map it from a credential */
      apiKey: string;
      /** The music to make: style, instruments, mood and beats per minute. Needed unless params has a composition_plan */
      prompt?: string;
      /** Seconds, 3 to 600. Without it, the model chooses */
      duration?: number;
      /** Makes music without singing */
      instrumental?: boolean;
      /** ID of the model */
      model?: string;
      /** Other fields of the request, with the names of the ElevenLabs API, such as {"seed": 7} */
      params?: Values;
      /** Key to write to. It ends with .mp3 */
      output: string;
    };
    output: {
      /** Key of the audio */
      file: string;
      /** What ElevenLabs charged, when it says so */
      credits: number;
      /** ElevenLabs' id of the request */
      requestId: string;
    };
  };
  'fuse/pkg/elevenlabs/soundEffect': {
    input: {
      /** API key from the ElevenLabs settings. Map it from a credential */
      apiKey: string;
      /** The sound to make, such as: heavy door closing in an empty hall */
      prompt: string;
      /** Seconds, 0.5 to 30. Without it, the model chooses */
      duration?: number;
      /** Makes a sound that can repeat without a gap */
      loop?: boolean;
      /** ID of the model */
      model?: string;
      /** Other fields of the request, with the names of the ElevenLabs API, such as {"seed": 7} */
      params?: Values;
      /** Key to write to. It ends with .mp3 or .wav. ElevenLabs gives .wav to the Pro plan and up */
      output: string;
    };
    output: {
      /** Key of the audio */
      file: string;
      /** What ElevenLabs charged, when it says so */
      credits: number;
      /** ElevenLabs' id of the request */
      requestId: string;
    };
  };
  'fuse/pkg/elevenlabs/speech': {
    input: {
      /** API key from the ElevenLabs settings. Map it from a credential */
      apiKey: string;
      /** What to say. The v3 and v4 models follow directions in brackets, such as [whispers] */
      text: string;
      /** ID of the voice. The function voices lists them */
      voice: string;
      /** ID of the model */
      model?: string;
      /** A longer text fails before anything is made or charged. Up to 10000 */
      maxCharacters?: number;
      /** Characters in each caption, at most. 1 gives one caption for each word */
      captionLength?: number;
      /** Other fields of the request, with the names of the ElevenLabs API, such as {"seed": 7} */
      params?: Values;
      /** Key to write to. It ends with .mp3 or .wav. ElevenLabs gives .wav to the Pro plan and up */
      output: string;
    };
    output: {
      /** Seconds until the last word ends */
      duration: number;
      /** What is said and when, as start, end and text. It fits the input captions of media/render */
      captions: Values[];
      /** Key of the audio */
      file: string;
      /** What ElevenLabs charged, when it says so */
      credits: number;
      /** ElevenLabs' id of the request */
      requestId: string;
    };
  };
  'fuse/pkg/elevenlabs/voices': {
    input: {
      /** API key from the ElevenLabs settings. Map it from a credential */
      apiKey: string;
      /** Words in the name, the description or the labels */
      search?: string;
      /** Language of the voice, such as pt */
      language?: string;
      /** Up to 100 */
      limit?: number;
    };
    output: {
      /** The voices of the account, with id, name, category, description, labels and previewUrl */
      voices: Values[];
    };
  };
  'fuse/pkg/email/parse': {
    input: {
      /** The raw message (RFC 5322), e.g. from an inbound webhook */
      raw?: string;
      /** The raw message as base64 */
      rawBase64?: string;
      /** Object store key of a .eml file */
      file?: string;
    };
    output: {
      /** Senders: name and address */
      from: Values[];
      /** Address of the first sender */
      fromAddress: string;
      /** Recipients */
      to: Values[];
      /** Cc recipients */
      cc: Values[];
      /** Subject */
      subject: string;
      /** Date, RFC 3339 */
      date: string;
      /** Message-ID */
      messageId: string;
      /** In-Reply-To */
      inReplyTo: string;
      /** Plain text body */
      text: string;
      /** HTML body */
      html: string;
      /** filename, contentType, size and the object store file key */
      attachments: Values[];
    };
  };
  'fuse/pkg/email/send': {
    input: {
      /** smtp (default), resend or cloudflare */
      driver?: 'smtp' | 'resend' | 'cloudflare';
      /** Sender, e.g. Loja <pedidos@loja.com.br> */
      from: string;
      /** Recipients: a list, or a comma separated string */
      to: Any;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients (never shown in headers) */
      bcc?: Any;
      /** Reply-To addresses */
      replyTo?: Any;
      /** Subject */
      subject?: string;
      /** Plain text body */
      text?: string;
      /** HTML body */
      html?: string;
      /** Object store keys, or {file, filename, contentType} */
      attachments?: Any[];
      /** Extra headers, e.g. In-Reply-To */
      headers?: Values;
      /** smtp: server host */
      host?: string;
      /** smtp: port (587 with starttls, 465 with tls) */
      port?: number;
      /** smtp: starttls (default), tls or none */
      security?: 'starttls' | 'tls' | 'none';
      /** smtp: user. Map it from a credential */
      username?: string;
      /** smtp: password. Map it from a credential */
      password?: string;
      /** resend: API key. Map it from a credential */
      apiKey?: string;
      /** cloudflare: API token with Email Sending permission */
      apiToken?: string;
      /** cloudflare: account id */
      accountId?: string;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Message-ID, or the provider's id */
      messageId: string;
      /** Number of recipients */
      recipients: number;
      /** The provider's answer, for resend and cloudflare */
      provider: Any;
    };
  };
  'fuse/pkg/fiscal/read-any-xml': {
    input: {
      /** Object store key of the XML file */
      file?: string;
      /** The XML as text, instead of file */
      content?: string;
      /** The XML in base64, instead of file */
      contentBase64?: string;
      /** Provider registry key. Defaults to the configured default provider */
      provider?: string;
      /** Model id. Defaults to the provider's configured default model */
      model?: string;
      /** Models to try, in order, when the first one fails: a list of model ids or of {provider, model} */
      fallbackModels?: Any[];
    };
    output: {
      /** nfe, nfse-nacional, abrasf or unknown */
      layout: string;
      /** The notes of the file. Amounts and quantities are decimal text, such as '1234.50' */
      notes: Any[];
      /** How many notes the file has */
      count: number;
      /** Where a model found each field, when the layout is unknown. Check them once, then give them to read-xml for files of the same layout */
      paths: Values;
      /** The model that found the fields, when the layout is unknown */
      model: string;
      /** Token usage, when a model was asked */
      usage: Values;
    };
  };
  'fuse/pkg/fiscal/read-xml': {
    input: {
      /** Object store key of the XML file */
      file?: string;
      /** The XML as text, instead of file */
      content?: string;
      /** The XML in base64, instead of file */
      contentBase64?: string;
      /** For a layout the package does not know: where each field is, as returned in paths by read-any-xml */
      paths?: Values;
    };
    output: {
      /** nfe, nfse-nacional, abrasf or unknown */
      layout: string;
      /** The notes of the file. Amounts and quantities are decimal text, such as '1234.50' */
      notes: Any[];
      /** How many notes the file has */
      count: number;
    };
  };
  'fuse/pkg/gcp/pubsub-publish': {
    input: {
      /** Topic id, or projects/<project>/topics/<id> */
      topic: string;
      /** Message body: text is sent as is, anything else as JSON */
      body?: Any;
      /** Message attributes or application properties */
      attributes?: Record<string, string>;
      /** GCP project id (required unless topic is a full name) */
      project?: string;
      /** Ordering key, for topics with message ordering */
      orderingKey?: string;
      /** Service account key JSON. Map it from a credential; required unless the server allows ambient credentials or points at an emulator */
      serviceAccountJson?: string;
    };
    output: {
      /** Id the provider gave the message */
      messageId: string;
    };
  };
  'fuse/pkg/gcp/storage-get': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key to save the object to. When empty the object is returned inline (up to 1 MiB) */
      file?: string;
      /** Service account key JSON. Map it from a credential; required unless the server allows ambient credentials or points at an emulator */
      serviceAccountJson?: string;
    };
    output: {
      /** Object store key the object was saved to */
      file: string;
      /** The object as text, when no file was given and it is UTF-8 */
      content: string;
      /** The object as base64, when no file was given and it is binary */
      contentBase64: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/gcp/storage-list': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Only keys that start with this prefix */
      prefix?: string;
      /** Maximum objects to return (default 1000) */
      limit?: number;
      /** Service account key JSON. Map it from a credential; required unless the server allows ambient credentials or points at an emulator */
      serviceAccountJson?: string;
    };
    output: {
      /** Objects: key, size, updated, contentType, etag */
      objects: Any[];
      /** Number of objects returned */
      count: number;
      /** True when there are more objects than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/gcp/storage-put': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Content type (default application/octet-stream) */
      contentType?: string;
      /** Service account key JSON. Map it from a credential; required unless the server allows ambient credentials or points at an emulator */
      serviceAccountJson?: string;
    };
    output: {
      /** Object key written */
      key: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/gcp/storage-signed-url': {
    input: {
      /** Bucket name */
      bucket: string;
      /** Object key (path in the bucket) */
      key: string;
      /** GET to download or PUT to upload (default GET) */
      method?: 'GET' | 'PUT';
      /** Seconds the URL stays valid (default 900, max 604800) */
      expiresIn?: number;
      /** Service account key JSON. Map it from a credential; required unless the server allows ambient credentials or points at an emulator */
      serviceAccountJson?: string;
    };
    output: {
      /** The signed URL */
      url: string;
      /** HTTP method the URL allows */
      method: string;
      /** When the URL expires (RFC 3339) */
      expiresAt: string;
    };
  };
  'fuse/pkg/gdrive/create-folder': {
    input: {
      /** Id of the parent folder */
      folderId: string;
      /** Folder name */
      name: string;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Id of the folder */
      folderId: string;
      /** Folder name */
      name: string;
      /** Link that opens the folder in the browser */
      link: string;
      /** False when a folder with this name was already there */
      created: boolean;
    };
  };
  'fuse/pkg/gdrive/get': {
    input: {
      /** Id of the file, from list or from its link */
      fileId: string;
      /** Object store key to save the file to. When empty the file is returned inline (up to 1 MiB) */
      file?: string;
      /** Format for Google Docs, Sheets and Slides: pdf, docx, xlsx, csv, pptx, txt or a content type (default docx, xlsx or pptx) */
      exportAs?: string;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Object store key the file was saved to */
      file: string;
      /** The file as text, when no file key was given and it is UTF-8 */
      content: string;
      /** The file as base64, when no file key was given and it is binary */
      contentBase64: string;
      /** File name */
      name: string;
      /** Content type of the data returned */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/gdrive/list': {
    input: {
      /** Id of the folder, from its link. root is the account's own drive */
      folderId: string;
      /** Only names with this text */
      nameContains?: string;
      /** Only files of this content type */
      contentType?: string;
      /** Maximum entries to return (default 1000) */
      limit?: number;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Entries sorted by name: fileId, name, type (file or dir), contentType, size, modified, link */
      entries: Any[];
      /** Number of entries returned */
      count: number;
      /** True when there are more entries than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/gdrive/move': {
    input: {
      /** Id of the file, from list or from its link */
      fileId: string;
      /** Id of the folder to move to */
      folderId?: string;
      /** New name */
      name?: string;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Id of the file */
      fileId: string;
      /** File name */
      name: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
      /** Link that opens the file in the browser */
      link: string;
    };
  };
  'fuse/pkg/gdrive/put': {
    input: {
      /** Id of the folder to write in */
      folderId: string;
      /** File name */
      name: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Content type (default from the file name) */
      contentType?: string;
      /** Replace the content of a file with the same name in the folder (default false) */
      overwrite?: boolean;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Id of the file */
      fileId: string;
      /** File name */
      name: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
      /** Link that opens the file in the browser */
      link: string;
    };
  };
  'fuse/pkg/gdrive/trash': {
    input: {
      /** Id of the file, from list or from its link */
      fileId: string;
      /** Service account key JSON. Map it from a credential */
      serviceAccountJson?: string;
      /** With a service account: user to act as (needs domain-wide delegation) */
      subject?: string;
      /** OAuth client id, with clientSecret and refreshToken instead of a service account */
      clientId?: string;
      /** OAuth client secret. Map it from a credential */
      clientSecret?: string;
      /** OAuth refresh token of the user. Map it from a credential */
      refreshToken?: string;
    };
    output: {
      /** Id of the file */
      fileId: string;
      /** File name */
      name: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
      /** Link that opens the file in the browser */
      link: string;
    };
  };
  'fuse/pkg/higgsfield/estimate': {
    input: {
      /** Key id and key secret from console.higgsfield.ai, joined by a colon. Map it from a credential */
      apiKey: string;
      /** Endpoint ID of the model, from its page in https://docs.higgsfield.ai, such as meta/muse-image-2.0/text-to-image */
      model: string;
      /** What to make. It is sent as the parameter prompt */
      prompt?: string;
      /** Other parameters of the model, from its page, such as {"aspect_ratio": "9:16"} */
      params?: Values;
      /** Files the model works on: the parameter that takes the address, and a file key or a list of keys, such as {"image_urls": ["ads/product.png"]}. PNG, JPEG, WebP, GIF, WAV or MP4 */
      files?: Values;
    };
    output: {
      /** Price of the generation in US dollars */
      usd: number;
    };
  };
  'fuse/pkg/higgsfield/generate': {
    input: {
      /** Key id and key secret from console.higgsfield.ai, joined by a colon. Map it from a credential */
      apiKey: string;
      /** Endpoint ID of the model, from its page in https://docs.higgsfield.ai, such as meta/muse-image-2.0/text-to-image */
      model: string;
      /** What to make. It is sent as the parameter prompt */
      prompt?: string;
      /** Other parameters of the model, from its page, such as {"aspect_ratio": "9:16"} */
      params?: Values;
      /** Files the model works on: the parameter that takes the address, and a file key or a list of keys, such as {"image_urls": ["ads/product.png"]}. PNG, JPEG, WebP, GIF, WAV or MP4 */
      files?: Values;
      /** The most this generation may cost, in US dollars. The price is asked first, and nothing is made or charged when it is higher */
      maxUsd: number;
      /** Key to write to, such as ads/scene-1. The extension comes from the file that was made, and several files get -1, -2 and so on */
      output: string;
    };
    output: {
      /** Key of the first file */
      file: string;
      /** Keys of all files */
      files: string[];
      /** Price in US dollars, as Higgsfield gave it before the generation */
      usd: number;
      /** Higgsfield's id of the generation */
      requestId: string;
    };
  };
  'fuse/pkg/http/download': {
    input: {
      /** The http or https URL to download */
      url: string;
      /** File key to save to, for example imports/report.pdf. An existing file is replaced. Required unless asText is set */
      file?: string;
      /** Return the body in the output text and save no file. For a web page the next node reads */
      asText?: boolean;
      /** Request headers. After a redirect to another host only Accept, Accept-Language and User-Agent are sent */
      headers?: Values;
      /** Seconds for the whole download, up to 600 */
      timeout?: number;
      /** Fail when the file is larger than this. Default: FILES_MAX_SIZE_MB, the most that nodes reading a whole file take. Maximum: FILES_MAX_STREAM_SIZE_MB. With asText: default 1 MiB, maximum 10 MiB */
      maxBytes?: number;
      /** Where the site's login form is sent. When set, the node signs in first and downloads with the session */
      loginUrl?: string;
      /** User name or e-mail. Use a {{secret:NAME}} reference */
      loginUser?: string;
      /** Password. Use a {{secret:NAME}} reference */
      loginPassword?: string;
      /** Name of the user field in the form */
      loginUserField?: string;
      /** Name of the password field in the form */
      loginPasswordField?: string;
    };
    output: {
      /** The file key. Empty with asText */
      file: string;
      /** The body in UTF-8, only with asText */
      text: string;
      /** Size in bytes */
      size: number;
      /** SHA-256 of the file in hexadecimal, to tell if it was already downloaded */
      sha256: string;
      /** Content-Type sent by the server */
      contentType: string;
      /** The HTTP status */
      status: number;
    };
  };
  'fuse/pkg/http/request': {
    input: {
      /** The host to request */
      host: string;
      /** The path to request */
      path: string;
      /** The HTTP method to use */
      method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
      /** The body of the request */
      body?: string;
      /** HTTP request headers as a map (JSON object) */
      headers?: Values;
      /** The timeout of the request */
      timeout?: number;
      /** Return the body in the output text, in UTF-8, instead of in body. A binary answer fails the node */
      asText?: boolean;
      /** Header that carries the key of the step in POST and PATCH requests, the same when the step runs again, so that the service does the work once. Some services use another name, such as X-Idempotency-Key. "none" sends no key */
      idempotencyHeader?: string;
    };
    output: {
      /** The raw body of the response. Empty with asText */
      body: Any;
      /** The status of the response */
      status: number;
      /** The headers of the response */
      headers: Record<string, string>;
      /** The body as text in UTF-8, only with asText */
      text: string;
      /** The parsed body when the response says it is JSON: an object, a list or a single value. An empty object when it is not JSON */
      json: Any;
    };
  };
  'fuse/pkg/logic/if': {
    input: {
      /** Expression to evaluate */
      expression: string;
    } & Values;
    output: {};
  };
  'fuse/pkg/logic/rand': {
    input: {
      /** Minimum value of the random number */
      min?: number;
      /** Maximum value of the random number */
      max?: number;
    };
    output: {
      /** Generated random number */
      rand: number;
    };
  };
  'fuse/pkg/logic/sum': {
    input: {
      /** Values to sum */
      values: number[];
    };
    output: {
      /** Result of the sum */
      sum: number;
    };
  };
  'fuse/pkg/logic/timer': {
    input: {
      /** Timer in ms */
      timer: number;
    };
    output: {};
  };
  'fuse/pkg/mcp/call': {
    input: {
      /** Streamable HTTP endpoint of the MCP server, e.g. https://example.com/mcp */
      url: string;
      /** Bearer or OAuth access token sent as Authorization: Bearer <token>. Map it from a credential */
      token?: string;
      /** Extra HTTP headers sent on every request to the server */
      headers?: Values;
      /** Timeout in seconds for connecting and running the call */
      timeout?: number;
      /** Name of the tool to call, as returned by mcp/list-tools */
      tool: string;
      /** Tool arguments as a JSON object, matching the tool's input schema */
      arguments?: Values;
    };
    output: {
      /** Text content of the result, joined by new lines */
      text: string;
      /** Content items of the result (text, image, resource, ...) */
      content: Any[];
      /** Structured content of the result, when the tool returns one */
      structured: Any;
      /** True when the tool reported an error */
      isError: boolean;
      /** True when the result was larger than 1 MiB: text is cut and content or structured are left out */
      truncated: boolean;
    };
  };
  'fuse/pkg/mcp/list-tools': {
    input: {
      /** Streamable HTTP endpoint of the MCP server, e.g. https://example.com/mcp */
      url: string;
      /** Bearer or OAuth access token sent as Authorization: Bearer <token>. Map it from a credential */
      token?: string;
      /** Extra HTTP headers sent on every request to the server */
      headers?: Values;
      /** Timeout in seconds for connecting and running the call */
      timeout?: number;
    };
    output: {
      /** Tools offered by the server: name, title, description, inputSchema */
      tools: Values[];
      /** Number of tools */
      count: number;
    };
  };
  'fuse/pkg/media/animate': {
    input: {
      /** Key to write the video to. It ends with .mp4 */
      output: string;
      /** A ready animation: reel (default reel). Its texts and scenes go in data */
      template?: 'reel';
      /** A page of your own instead of the template: its HTML, or the key of an .html file. It animates with CSS or JavaScript, and reads window.fuse. Google Fonts work by their usual address */
      html?: string;
      /** What the page shows. It is window.fuse.data */
      data?: Values;
      /** Files the page may use, as name and key, such as {"photo.jpg": "shorts/photo.jpg"}. The page finds them at files/<name>. Besides Google Fonts, it reaches nothing else */
      files?: Values;
      /** Seconds. Required for a page that does not set fuse.duration */
      duration?: number;
      /** Shape: 9:16 (default), 16:9, 1:1 or 4:5. The shorter side of the page has 1080 CSS pixels */
      aspect?: '9:16' | '16:9' | '1:1' | '4:5';
      /** Pixels of the shorter side of the video, 240 to 2160 (default 1080) */
      resolution?: number;
      /** Frames per second, 10 to 60 (default 30) */
      fps?: number;
      /** Pictures in each frame, 1 to 16 (default 1). With 4 or more, fast movement gets the blur of a camera, and the work takes as many times longer. The templates have it already */
      blur?: number;
    };
    output: {
      /** Key the video was written to */
      file: string;
      /** Seconds */
      duration: number;
      /** Width in pixels */
      width: number;
      /** Height in pixels */
      height: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/media/audio': {
    input: {
      /** The sounds to join, in order, up to 100. Each is the key of an audio or a video, or an object with file and optional start (second), duration (seconds) and volume (0 to 2) */
      files: Any[];
      /** Key to write to. It ends with .mp3, .m4a, .wav, .flac or .ogg, which decides the format */
      output: string;
      /** Loudness in LUFS, -40 to -5, such as -14 for video sites or -16 for podcasts (default 0, which leaves it as it is) */
      loudness?: number;
      /** 1 for mono or 2 for stereo (default 2) */
      channels?: number;
      /** In Hz (default 48000). Speech recognition often wants 16000 and one channel */
      sampleRate?: number;
    };
    output: {
      /** Key the audio was written to */
      file: string;
      /** Seconds */
      duration: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/media/frame': {
    input: {
      /** Key of the video */
      file: string;
      /** Key to write the image to. It ends with .png, .jpg or .webp, which decides the format */
      output: string;
      /** Second of the video to take (default 0) */
      at?: number;
      /** Width in pixels (default the width of the video) */
      width?: number;
      /** Of .jpg and .webp, 1 to 100 (default 90) */
      quality?: number;
    };
    output: {
      /** Key the image was written to */
      file: string;
      /** Width in pixels */
      width: number;
      /** Height in pixels */
      height: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/media/image': {
    input: {
      /** Key of the image: PNG, JPEG or WebP */
      file: string;
      /** Key to write to. It ends with .png, .jpg or .webp, which decides the format */
      output: string;
      /** Width in pixels. With only one of width and height, the image keeps its shape */
      width?: number;
      /** Height in pixels */
      height?: number;
      /** With both sides: crop fills the frame and cuts the rest (default), pad shows the whole image over background, blur shows it over a blurred copy */
      fit?: 'crop' | 'pad' | 'blur';
      /** Color behind the image, such as #ffffff (default #000000). Transparent parts show it */
      background?: string;
      /** Of .jpg and .webp, 1 to 100 (default 90) */
      quality?: number;
      /** Key of an image to put over a corner. A PNG or WebP may have transparent parts */
      logo?: string;
      /** top-right (default), top-left, bottom-right or bottom-left */
      logoPosition?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
      /** Width of the logo as a percentage of the picture, 1 to 100 (default 15) */
      logoWidth?: number;
    };
    output: {
      /** Key the image was written to */
      file: string;
      /** Width in pixels */
      width: number;
      /** Height in pixels */
      height: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/media/info': {
    input: {
      /** Object store key of a video, an audio or an image, relative to files/ */
      file: string;
    };
    output: {
      /** video, audio or image */
      kind: string;
      /** Seconds, 0 for an image */
      duration: number;
      /** Width of the picture in pixels */
      width: number;
      /** Height of the picture in pixels */
      height: number;
      /** Frames per second */
      fps: number;
      /** Whether there is sound */
      hasAudio: boolean;
      /** Such as h264, hevc or png */
      videoCodec: string;
      /** Such as aac or mp3 */
      audioCodec: string;
      /** Of the sound, in Hz */
      sampleRate: number;
      /** Of the sound: 1 mono, 2 stereo */
      channels: number;
    };
  };
  'fuse/pkg/media/render': {
    input: {
      /** The pictures in order, up to 100. Each is a file key, or an object with file (a video or an image) and optional start (second of the clip), duration (seconds; default the voice, the rest of the clip, or 4 for an image), voice (key of a narration for this scene), caption (text shown while the scene speaks), volume of the clip (0 to 2, default 1), fit (crop, pad or blur) and motion of an image (none, zoom-in or zoom-out) */
      scenes: Any[];
      /** Key to write the video to. It ends with .mp4 */
      output: string;
      /** Shape: 9:16 (default), 16:9, 1:1 or 4:5 */
      aspect?: '9:16' | '16:9' | '1:1' | '4:5';
      /** Pixels of the shorter side, 240 to 2160 (default 1080). Above 1440, the server needs MEDIA_MAX_MEMORY_MB of 2048 */
      resolution?: number;
      /** Frames per second, 10 to 60 (default 30) */
      fps?: number;
      /** How pictures of another shape fill the frame: crop cuts the sides (default), pad shows background, blur shows a blurred copy */
      fit?: 'crop' | 'pad' | 'blur';
      /** How images move: none (default), zoom-in or zoom-out */
      motion?: 'none' | 'zoom-in' | 'zoom-out';
      /** Color behind pictures, such as #ffffff (default #000000) */
      background?: string;
      /** Between scenes: none, fade, dissolve, fade-black, fade-white, slide-left, slide-right, slide-up, slide-down, wipe-left, wipe-right, circle, zoom (default none) */
      transition?:
        | 'none'
        | 'fade'
        | 'dissolve'
        | 'fade-black'
        | 'fade-white'
        | 'slide-left'
        | 'slide-right'
        | 'slide-up'
        | 'slide-down'
        | 'wipe-left'
        | 'wipe-right'
        | 'circle'
        | 'zoom';
      /** Seconds, 0.1 to 3 (default 0.5) */
      transitionDuration?: number;
      /** Key of a narration for the whole video. The last scene stays until it ends */
      voice?: string;
      /** Key of the music. It repeats until the end */
      music?: string;
      /** 0 to 2 (default 0.3) */
      musicVolume?: number;
      /** Lower the music while a voice speaks (default true) */
      ducking?: boolean;
      /** Loudness of the whole video in LUFS, -40 to -5 (default -14, as YouTube). 0 leaves it as it is */
      loudness?: number;
      /** Key of an .srt or .vtt file, or a list of objects with start, end and text */
      captions?: Any;
      /** Optional position (bottom, middle, top), size (percentage of the shorter side, default 6), color, outline, uppercase and font (the name of a font of Google Fonts, or the key of a .ttf or .otf file) */
      captionStyle?: Values;
      /** Key of an image to put over a corner. A PNG or WebP may have transparent parts */
      logo?: string;
      /** top-right (default), top-left, bottom-right or bottom-left */
      logoPosition?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
      /** Width of the logo as a percentage of the picture, 1 to 100 (default 15) */
      logoWidth?: number;
    };
    output: {
      /** Key the video was written to */
      file: string;
      /** Seconds */
      duration: number;
      /** Width in pixels */
      width: number;
      /** Height in pixels */
      height: number;
      /** Whether there is sound */
      hasAudio: boolean;
      /** Size in bytes */
      size: number;
      /** Scenes: start and duration of each in the video, in seconds */
      scenes: Any[];
    };
  };
  'fuse/pkg/ocr/datalab': {
    input: {
      /** Datalab API key. Map it from a credential */
      apiKey: string;
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** lite, fast, balanced (default) or accurate */
      mode?: 'lite' | 'fast' | 'balanced' | 'accurate';
      /** Object store key to write the text to. The result then has file, and no text or pages */
      output?: string;
      /** Write a line {N} and 48 dashes before each page, N from 0 */
      pageMarkers?: boolean;
    };
    output: {
      /** The pages as Markdown */
      markdown: string;
      /** Pages: page and markdown */
      pages: Any[];
      /** Pages Datalab read */
      pageCount: number;
      /** Datalab's parse quality score, 0 to 5, when it sends one */
      qualityScore: number;
      /** Cost in US cents, when Datalab sends it */
      costCents: number;
      /** Datalab's id of the job */
      requestId: string;
      /** Size of the text in bytes */
      size: number;
      /** Key the text was written to, when output is set */
      file: string;
    };
  };
  'fuse/pkg/ocr/datalab-extract': {
    input: {
      /** Datalab API key. Map it from a credential */
      apiKey: string;
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** JSON Schema of the data to extract */
      schema: Values;
      /** fast, balanced (default) or accurate */
      mode?: 'fast' | 'balanced' | 'accurate';
    };
    output: {
      /** The extracted data */
      data: Values;
      /** Pages Datalab read */
      pageCount: number;
      /** Cost in US cents, when Datalab sends it */
      costCents: number;
      /** Datalab's id of the job */
      requestId: string;
    };
  };
  'fuse/pkg/ocr/tesseract': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** Tesseract language codes joined with + (default por+eng) */
      languages?: string;
      /** Resolution PDF pages are drawn at, 36 to 600 (default 300) */
      dpi?: number;
      /** Page segmentation mode: 3 automatic (default), 1 also turns rotated pages, 4 one column, 6 one block, 11 sparse text */
      layout?: number;
      /** Object store key to write the text to. The result then has file, and no text or pages */
      output?: string;
      /** Write a line {N} and 48 dashes before each page, N from 0 */
      pageMarkers?: boolean;
    };
    output: {
      /** The text of the pages */
      text: string;
      /** Pages: page, text and confidence */
      pages: Any[];
      /** Pages in the file (1 for an image) */
      pageCount: number;
      /** Average confidence of the words, 0 to 100 */
      confidence: number;
      /** Size of the text in bytes */
      size: number;
      /** Key the text was written to, when output is set */
      file: string;
    };
  };
  'fuse/pkg/pdf/extract-pages': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
      /** Pages to keep, 1 based and in this order, e.g. 1-3,7 or 5- */
      pages: string;
      /** Object store key to write the PDF to. When empty it is returned inline, up to 1 MiB */
      output?: string;
    };
    output: {
      /** Key the PDF was written to, when output is set */
      file: string;
      /** The PDF as base64, when output is not set */
      contentBase64: string;
      /** Pages in the new PDF */
      pageCount: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/pdf/info': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
    };
    output: {
      /** Pages in the file */
      pageCount: number;
      /** Pages that show something but have almost no text, such as scans */
      pagesWithoutText: number[];
      /** Pages with text where images also cover 5% or more. Text inside the images is not read */
      pagesWithImages: number[];
      /** True when some page read has no text. Use an ocr function for those */
      needsOcr: boolean;
      /** Document information: Title, Author, CreationDate and so on, when set */
      metadata: Values;
    };
  };
  'fuse/pkg/pdf/merge': {
    input: {
      /** Object store keys of the PDFs, in order (up to 100) */
      files: string[];
      /** Object store key to write the PDF to. When empty it is returned inline, up to 1 MiB */
      output?: string;
    };
    output: {
      /** Key the PDF was written to, when output is set */
      file: string;
      /** The PDF as base64, when output is not set */
      contentBase64: string;
      /** Pages in the new PDF */
      pageCount: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/pdf/to-images': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** Resolution, 36 to 600 (default 150). Lowered for very large pages */
      dpi?: number;
      /** Where to save the images: <prefix>/page-0001.png (default pdf/<workflow>/<execution>) */
      prefix?: string;
    };
    output: {
      /** Images: page, file, width, height and dpi */
      images: Any[];
      /** Number of images */
      count: number;
      /** Pages in the file */
      pageCount: number;
    };
  };
  'fuse/pkg/pdf/to-markdown': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** Object store key to write the text to. The result then has file, and no text or pages */
      output?: string;
      /** Write a line {N} and 48 dashes before each page, N from 0 */
      pageMarkers?: boolean;
    };
    output: {
      /** The pages as Markdown */
      markdown: string;
      /** Pages: page and markdown */
      pages: Any[];
      /** Pages in the file */
      pageCount: number;
      /** Pages that show something but have almost no text, such as scans */
      pagesWithoutText: number[];
      /** Pages with text where images also cover 5% or more. Text inside the images is not read */
      pagesWithImages: number[];
      /** True when some page read has no text. Use an ocr function for those */
      needsOcr: boolean;
      /** Size of the text in bytes */
      size: number;
      /** Key the text was written to, when output is set */
      file: string;
    };
  };
  'fuse/pkg/pdf/to-text': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. invoices/12.pdf) */
      file?: string;
      /** Inline file as base64, used when file is not set */
      contentBase64?: string;
      /** Password of an encrypted PDF. Map it from a credential */
      password?: string;
      /** Pages to use, 1 based, e.g. 1-3,7 or 5- (default all) */
      pages?: string;
      /** Object store key to write the text to. The result then has file, and no text or pages */
      output?: string;
      /** Write a line {N} and 48 dashes before each page, N from 0 */
      pageMarkers?: boolean;
      /** Read the columns of a page one after the other, by their position. Without it the text comes in the order the file stores it, which can have the right column first */
      columns?: boolean;
    };
    output: {
      /** The text of the pages */
      text: string;
      /** Pages: page and text */
      pages: Any[];
      /** Pages in the file */
      pageCount: number;
      /** Pages that show something but have almost no text, such as scans */
      pagesWithoutText: number[];
      /** Pages with text where images also cover 5% or more. Text inside the images is not read */
      pagesWithImages: number[];
      /** True when some page read has no text. Use an ocr function for those */
      needsOcr: boolean;
      /** Size of the text in bytes */
      size: number;
      /** Key the text was written to, when output is set */
      file: string;
    };
  };
  'fuse/pkg/resend/api-keys/create': {
    input: {
      /** Name of the key */
      name: string;
      /** sending_access can only send e-mails. full_access can do everything */
      permission: string;
      /** Domain that a sending_access key may send from */
      domainId?: string;
      /** Id of the credential to save the secret in, as the field apiKey. It replaces one with this id */
      credentialId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the key */
      id: string;
      /** Credential that has the key */
      credentialId: string;
    };
  };
  'fuse/pkg/resend/api-keys/delete': {
    input: {
      /** Id of the key */
      keyId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the key */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/api-keys/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/api-keys/update': {
    input: {
      /** Id of the key */
      keyId: string;
      /** New name */
      name: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the key */
      id: string;
    };
  };
  'fuse/pkg/resend/api/request': {
    input: {
      /** Path of the call, such as /logs */
      path: string;
      /** GET (default), POST, PUT, PATCH or DELETE */
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      /** Query parameters */
      query?: Values;
      /** JSON body, with the field names of Resend */
      body?: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The answer, without secrets */
      response: Any;
    };
  };
  'fuse/pkg/resend/api/usage': {
    input: {
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** E-mails sent today and this month, and the limits */
      emails: Values;
      /** Contacts and the limit */
      contacts: Values;
      /** Domains and the limit */
      domains: Values;
      /** Segments and the limit */
      segments: Values;
      /** Calls allowed in a time */
      rateLimit: Values;
    };
  };
  'fuse/pkg/resend/automations/cancel-run': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Id of the run */
      runId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the run */
      id: string;
    };
  };
  'fuse/pkg/resend/automations/create': {
    input: {
      /** Name of the automation */
      name: string;
      /** Steps, as {key, type, config}. The first has the type trigger */
      steps: Any[];
      /** What follows what, as {from, to, type} */
      connections: Any[];
      /** enabled or disabled (default) */
      status?: 'enabled' | 'disabled';
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the automation */
      id: string;
    };
  };
  'fuse/pkg/resend/automations/delete': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the automation */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/automations/duplicate': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the new automation */
      id: string;
    };
  };
  'fuse/pkg/resend/automations/get': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the automation */
      id: string;
      /** Name */
      name: string;
      /** enabled, disabled or draining */
      status: string;
      /** Steps */
      steps: Any[];
      /** What follows what */
      connections: Any[];
    };
  };
  'fuse/pkg/resend/automations/get-run': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Id of the run */
      runId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the run */
      id: string;
      /** running, completed, failed, cancelled, quota_exceeded or skipped */
      status: string;
      /** Why it has the status */
      reason: string;
      /** Steps that ran, with their result */
      steps: Any[];
    };
  };
  'fuse/pkg/resend/automations/list': {
    input: {
      /** enabled, disabled or draining */
      status?: 'enabled' | 'disabled' | 'draining';
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/automations/list-runs': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Status of the run, such as running or failed */
      status?: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/automations/retry-run': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Id of the run */
      runId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the run */
      id: string;
    };
  };
  'fuse/pkg/resend/automations/stop': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** true lets the runs in progress finish. Otherwise they are cancelled */
      drain?: boolean;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the automation */
      id: string;
      /** disabled or draining */
      status: string;
    };
  };
  'fuse/pkg/resend/automations/update': {
    input: {
      /** Id of the automation */
      automationId: string;
      /** Name of the automation */
      name?: string;
      /** enabled or disabled (default) */
      status?: 'enabled' | 'disabled';
      /** Steps, as {key, type, config}. The first has the type trigger */
      steps?: Any[];
      /** What follows what, as {from, to, type} */
      connections?: Any[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the automation */
      id: string;
    };
  };
  'fuse/pkg/resend/broadcasts/cancel': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast */
      id: string;
    };
  };
  'fuse/pkg/resend/broadcasts/create': {
    input: {
      /** Segment that gets it */
      segmentId: string;
      /** Sender, on a verified domain */
      from: string;
      /** Subject */
      subject: string;
      /** HTML. Put {{{RESEND_UNSUBSCRIBE_URL}}} in a link, so that people can leave */
      html?: string;
      /** Plain text */
      text?: string;
      /** Name that only you see */
      name?: string;
      /** Text that mail apps show after the subject */
      previewText?: string;
      /** Reply-To addresses */
      replyTo?: Any;
      /** Topic. People who left the topic do not get it */
      topicId?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast, a draft until send */
      id: string;
    };
  };
  'fuse/pkg/resend/broadcasts/delete': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/broadcasts/duplicate': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the new broadcast */
      id: string;
    };
  };
  'fuse/pkg/resend/broadcasts/get': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast */
      id: string;
      /** Name */
      name: string;
      /** Status, such as draft or sent */
      status: string;
      /** Segment */
      segmentId: string;
      /** Sender */
      from: string;
      /** Subject */
      subject: string;
      /** HTML */
      html: string;
      /** Plain text */
      text: string;
      /** When it is to be sent */
      scheduledAt: string;
      /** When it was sent */
      sentAt: string;
    };
  };
  'fuse/pkg/resend/broadcasts/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/broadcasts/list-clicked-links': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/broadcasts/list-recipients': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** sent, delivered, opened, clicked, bounced, complained, unsubscribed or suppressed */
      type:
        | 'sent'
        | 'delivered'
        | 'opened'
        | 'clicked'
        | 'bounced'
        | 'complained'
        | 'unsubscribed'
        | 'suppressed';
      /** Only this address */
      email?: string;
      /** permanent, transient or undetermined */
      bounceType?: 'permanent' | 'transient' | 'undetermined';
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/broadcasts/send': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** When to send it: a date and time in ISO 8601, or words such as in 1 hour. Default: now */
      scheduledAt?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast */
      id: string;
    };
  };
  'fuse/pkg/resend/broadcasts/update': {
    input: {
      /** Id of the broadcast */
      broadcastId: string;
      /** Segment that gets it */
      segmentId?: string;
      /** Sender, on a verified domain */
      from?: string;
      /** Subject */
      subject?: string;
      /** HTML. Put {{{RESEND_UNSUBSCRIBE_URL}}} in a link, so that people can leave */
      html?: string;
      /** Plain text */
      text?: string;
      /** Name that only you see */
      name?: string;
      /** Text that mail apps show after the subject */
      previewText?: string;
      /** Reply-To addresses */
      replyTo?: Any;
      /** Topic. People who left the topic do not get it */
      topicId?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the broadcast */
      id: string;
    };
  };
  'fuse/pkg/resend/contact-properties/create': {
    input: {
      /** Name of the property */
      key: string;
      /** string, number or boolean */
      type: 'string' | 'number' | 'boolean';
      /** Value for contacts that have none */
      fallback?: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the property */
      id: string;
    };
  };
  'fuse/pkg/resend/contact-properties/delete': {
    input: {
      /** Id of the property */
      propertyId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the property */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/contact-properties/get': {
    input: {
      /** Id of the property */
      propertyId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the property */
      id: string;
      /** Name of the property */
      key: string;
      /** Its type */
      type: string;
      /** Value for contacts that have none */
      fallback: Any;
    };
  };
  'fuse/pkg/resend/contact-properties/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/contact-properties/update': {
    input: {
      /** Id of the property */
      propertyId: string;
      /** Value for contacts that have none */
      fallback: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the property */
      id: string;
    };
  };
  'fuse/pkg/resend/contacts/add-to-segment': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** Id of the segment */
      segmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
    };
  };
  'fuse/pkg/resend/contacts/create': {
    input: {
      /** E-mail address */
      email: string;
      /** First name */
      firstName?: string;
      /** Last name */
      lastName?: string;
      /** true stops every broadcast to this person */
      unsubscribed?: boolean;
      /** Values of your own properties, which contact-properties/create makes first */
      properties?: Values;
      /** Ids of the segments to add the contact to */
      segments?: Any[];
      /** Topics by id, such as {"<id>": "opt_in"}, or opt_out */
      topics?: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
    };
  };
  'fuse/pkg/resend/contacts/delete': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id or address of the contact */
      contact: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/contacts/get': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
      /** E-mail address */
      email: string;
      /** First name */
      firstName: string;
      /** Last name */
      lastName: string;
      /** Whether broadcasts are stopped */
      unsubscribed: boolean;
      /** Your own properties */
      properties: Values;
      /** When it was created */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/contacts/get-import': {
    input: {
      /** Id of the import */
      importId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the import */
      id: string;
      /** queued, in_progress, completed or failed */
      status: string;
      /** total, created, updated, skipped and failed */
      counts: Values;
      /** When it ended */
      completedAt: string;
    };
  };
  'fuse/pkg/resend/contacts/import': {
    input: {
      /** Object store key of a CSV file, such as one from sheet/csv-write */
      file?: string;
      /** The CSV as text, used when file is not set */
      content?: string;
      /** The CSV as base64, used when file and content are not set */
      contentBase64?: string;
      /** Which column has what: {"email": "E-mail", "first_name": "Nome", "properties": {"plan": {"column": "Plano", "type": "string"}}} */
      columns?: Values;
      /** upsert (default) updates a contact that exists, skip leaves it */
      onConflict?: 'upsert' | 'skip';
      /** Ids of the segments to add the contact to */
      segments?: Any[];
      /** Topics by id, such as {"<id>": "opt_in"}, or opt_out */
      topics?: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the import. Give it to get-import to follow it */
      id: string;
    };
  };
  'fuse/pkg/resend/contacts/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/contacts/list-imports': {
    input: {
      /** queued, in_progress, completed or failed */
      status?: 'queued' | 'in_progress' | 'completed' | 'failed';
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/contacts/list-segments': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/contacts/list-topics': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/contacts/remove-from-segment': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** Id of the segment */
      segmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/contacts/save': {
    input: {
      /** E-mail address */
      email: string;
      /** First name */
      firstName?: string;
      /** Last name */
      lastName?: string;
      /** true stops every broadcast to this person */
      unsubscribed?: boolean;
      /** Values of your own properties, which contact-properties/create makes first */
      properties?: Values;
      /** Ids of the segments to add the contact to */
      segments?: Any[];
      /** Topics by id, such as {"<id>": "opt_in"}, or opt_out */
      topics?: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
      /** Whether the contact is new */
      created: boolean;
    };
  };
  'fuse/pkg/resend/contacts/set-topics': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** Topics by id, such as {"<id>": "opt_in"}, or opt_out */
      topics: Any;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
    };
  };
  'fuse/pkg/resend/contacts/update': {
    input: {
      /** Id or e-mail address of the contact */
      contact: string;
      /** New e-mail address */
      email?: string;
      /** First name */
      firstName?: string;
      /** Last name */
      lastName?: string;
      /** true stops every broadcast to this person */
      unsubscribed?: boolean;
      /** Values of your own properties, which contact-properties/create makes first */
      properties?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the contact */
      id: string;
    };
  };
  'fuse/pkg/resend/domains/connect-link': {
    input: {
      /** Id of the domain */
      domainId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Whether the DNS provider can add the records by a link */
      supported: boolean;
      /** DNS provider */
      provider: string;
      /** Links that add the records, as {purpose, url} */
      links: Any[];
    };
  };
  'fuse/pkg/resend/domains/create': {
    input: {
      /** The domain, such as mail.example.com */
      name: string;
      /** us-east-1 (default), eu-west-1, sa-east-1 (São Paulo) or ap-northeast-1. It cannot change later */
      region?: 'us-east-1' | 'eu-west-1' | 'sa-east-1' | 'ap-northeast-1';
      /** Subdomain for bounces. Default: send */
      customReturnPath?: string;
      /** Count opened e-mails */
      openTracking?: boolean;
      /** Count clicked links */
      clickTracking?: boolean;
      /** Subdomain of the tracked links */
      trackingSubdomain?: string;
      /** opportunistic (default), or enforced to send only over TLS */
      tls?: 'opportunistic' | 'enforced';
      /** {"sending": "enabled", "receiving": "disabled"} */
      capabilities?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the domain */
      id: string;
      /** Name */
      name: string;
      /** not_started, pending, verified, failed and so on */
      status: string;
      /** DNS records to add: {record, name, type, value, ttl, priority, status} */
      records: Any[];
      /** Region */
      region: string;
      /** Whether it sends and receives */
      capabilities: Values;
    };
  };
  'fuse/pkg/resend/domains/delete': {
    input: {
      /** Id of the domain */
      domainId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the domain */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/domains/get': {
    input: {
      /** Id of the domain */
      domainId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the domain */
      id: string;
      /** Name */
      name: string;
      /** not_started, pending, verified, failed and so on */
      status: string;
      /** DNS records to add: {record, name, type, value, ttl, priority, status} */
      records: Any[];
      /** Region */
      region: string;
      /** Whether it sends and receives */
      capabilities: Values;
    };
  };
  'fuse/pkg/resend/domains/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/domains/update': {
    input: {
      /** Id of the domain */
      domainId: string;
      /** Count opened e-mails */
      openTracking?: boolean;
      /** Count clicked links */
      clickTracking?: boolean;
      /** Subdomain of the tracked links */
      trackingSubdomain?: string;
      /** opportunistic (default), or enforced to send only over TLS */
      tls?: 'opportunistic' | 'enforced';
      /** {"sending": "enabled", "receiving": "disabled"} */
      capabilities?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the domain */
      id: string;
    };
  };
  'fuse/pkg/resend/domains/verify': {
    input: {
      /** Id of the domain */
      domainId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the domain. The check takes a while: read status with get */
      id: string;
    };
  };
  'fuse/pkg/resend/emails/cancel': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/emails/get': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
      /** The last thing that happened: queued, sent, delivered, opened, bounced and so on */
      status: string;
      /** Sender */
      from: string;
      /** Recipients */
      to: string[];
      /** Cc recipients */
      cc: string[];
      /** Bcc recipients */
      bcc: string[];
      /** Reply-To addresses */
      replyTo: string[];
      /** Subject */
      subject: string;
      /** HTML body */
      html: string;
      /** Plain text body */
      text: string;
      /** Message-ID header */
      messageId: string;
      /** Tags, as {name, value} */
      tags: Any[];
      /** When it is to be sent */
      scheduledAt: string;
      /** When it was created */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/emails/get-attachment': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** Id of the attachment */
      attachmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the attachment */
      id: string;
      /** Address to download the file for a short time. Give it to http/download */
      downloadUrl: string;
      /** When the address stops working */
      expiresAt: string;
      /** File name */
      filename: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/resend/emails/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/emails/list-attachments': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/emails/metrics': {
    input: {
      /** First day, such as 2026-12-01. Default: 6 days before the last */
      startDate?: string;
      /** Last day. Default: today */
      endDate?: string;
      /** Time zone of the periods, such as America/Sao_Paulo */
      timezone?: string;
      /** hourly, daily, weekly or monthly, with period in dimensions */
      granularity?: 'hourly' | 'daily' | 'weekly' | 'monthly';
      /** Which numbers, such as delivered, opened, bounced. Default: all */
      metrics?: string[];
      /** Split by period, domain, email or broadcast */
      dimensions?: string[];
      /** Only these domains */
      domainIds?: string[];
      /** Only these e-mails */
      emailIds?: string[];
      /** Only these broadcasts */
      broadcastIds?: string[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The numbers of the whole time */
      totals: Values;
      /** The numbers by dimension */
      items: Any[];
      /** First day */
      startDate: string;
      /** Last day */
      endDate: string;
    };
  };
  'fuse/pkg/resend/emails/reschedule': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** New date and time */
      scheduledAt: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/emails/send': {
    input: {
      /** Recipients: a list, or a comma separated text. At most 50 */
      to: Any;
      /** Sender, such as Loja <pedidos@loja.com.br>, on a verified domain. A template can have its own */
      from?: string;
      /** Subject. A template can have its own */
      subject?: string;
      /** HTML body */
      html?: string;
      /** Plain text body. Without it, Resend makes one from html */
      text?: string;
      /** Id or alias of a published template, instead of html and text */
      template?: string;
      /** Values for the variables of the template */
      variables?: Values;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients */
      bcc?: Any;
      /** Addresses that get the answer */
      replyTo?: Any;
      /** Object store keys, or {file or url, filename, contentType, contentId}. Show an image in html with cid:contentId */
      attachments?: Any[];
      /** Extra headers */
      headers?: Values;
      /** Names and values to find the e-mail by, as an object */
      tags?: Any;
      /** Topic of the e-mail. People who left the topic do not get it */
      topicId?: string;
      /** When to send it: a date and time in ISO 8601, or words such as in 1 hour */
      scheduledAt?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/emails/send-batch': {
    input: {
      /** The e-mails: a list of objects with the inputs of send, each with its own to. The inputs below fill in what an e-mail does not set */
      emails: Any[];
      /** Sender, such as Loja <pedidos@loja.com.br>, on a verified domain. A template can have its own */
      from?: string;
      /** Subject. A template can have its own */
      subject?: string;
      /** HTML body */
      html?: string;
      /** Plain text body. Without it, Resend makes one from html */
      text?: string;
      /** Id or alias of a published template, instead of html and text */
      template?: string;
      /** Values for the variables of the template */
      variables?: Values;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients */
      bcc?: Any;
      /** Addresses that get the answer */
      replyTo?: Any;
      /** Object store keys, or {file or url, filename, contentType, contentId}. Show an image in html with cid:contentId */
      attachments?: Any[];
      /** Extra headers */
      headers?: Values;
      /** Names and values to find the e-mail by, as an object */
      tags?: Any;
      /** Topic of the e-mail. People who left the topic do not get it */
      topicId?: string;
      /** When to send it: a date and time in ISO 8601, or words such as in 1 hour */
      scheduledAt?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of each e-mail, in the order of emails */
      ids: string[];
      /** How many e-mails were sent */
      count: number;
    };
  };
  'fuse/pkg/resend/emails/share': {
    input: {
      /** Id of the e-mail */
      emailId: string;
      /** How long the link works, such as 10m or 1 day. At most, and by default, 48h */
      expiresIn?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
      /** Link that shows the e-mail to anyone who has it */
      url: string;
    };
  };
  'fuse/pkg/resend/events/create': {
    input: {
      /** Name, such as user.created */
      name: string;
      /** Fields of the event and their types, such as {"plan": "string"}. Types are string, number, boolean and date */
      schema?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the event */
      id: string;
    };
  };
  'fuse/pkg/resend/events/delete': {
    input: {
      /** Id or name of the event */
      event: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the event */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/events/get': {
    input: {
      /** Id or name of the event */
      event: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the event */
      id: string;
      /** Name */
      name: string;
      /** Fields and types */
      schema: Values;
    };
  };
  'fuse/pkg/resend/events/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/events/send': {
    input: {
      /** Name of the event. It starts the automations that wait for it */
      event: string;
      /** Address of the person. Set it or contactId */
      email?: string;
      /** Id of the contact. Set it or email */
      contactId?: string;
      /** Data of the event, which the automation can use */
      payload?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Name of the event */
      event: string;
    };
  };
  'fuse/pkg/resend/events/update': {
    input: {
      /** Id or name of the event */
      event: string;
      /** Fields of the event and their types, such as {"plan": "string"}. Types are string, number, boolean and date */
      schema: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the event */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/add-labels': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the thread */
      threadId: string;
      /** Ids of labels */
      labels: string[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Labels of the thread */
      labels: Any[];
    };
  };
  'fuse/pkg/resend/inboxes/create': {
    input: {
      /** Address of the inbox, on a domain of the account */
      email: string;
      /** Name that only you see */
      name?: string;
      /** Name that people see as the sender */
      fromName?: string;
      /** true makes an address to forward mail to, so that the domain needs no MX record. get returns it */
      forwarding?: boolean;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the inbox */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/create-draft': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Recipients */
      to?: Any;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients */
      bcc?: Any;
      /** Subject */
      subject?: string;
      /** HTML body */
      html?: string;
      /** Plain text body */
      text?: string;
      /** Object store keys, or {file or url, filename, contentType} */
      attachments?: Any[];
      /** Thread to answer in */
      threadId?: string;
      /** E-mail of the thread to answer */
      replyToEmailId?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the draft */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/create-label': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Name of the label */
      name: string;
      /** Color, such as #E93D82 */
      color?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the label */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/delete': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the inbox */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/inboxes/delete-draft': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the draft */
      draftId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the draft */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/inboxes/forward': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the thread */
      threadId: string;
      /** Id of the e-mail in the thread */
      emailId: string;
      /** Recipients */
      to: Any;
      /** HTML body */
      html?: string;
      /** Plain text body */
      text?: string;
      /** Subject. Default: the one of the thread */
      subject?: string;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients */
      bcc?: Any;
      /** Object store keys, or {file or url, filename, contentType, contentId} */
      attachments?: Any[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/get': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the inbox */
      id: string;
      /** Address */
      email: string;
      /** Name */
      name: string;
      /** Name that people see */
      fromName: string;
      /** Unread threads */
      unread: number;
      /** Address to forward mail to */
      receivingAddress: string;
    };
  };
  'fuse/pkg/resend/inboxes/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/inboxes/list-drafts': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/inboxes/list-emails': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the thread */
      threadId: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/inboxes/list-labels': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The labels: {id, name, color} */
      items: Any[];
    };
  };
  'fuse/pkg/resend/inboxes/list-threads': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** inbox (default), archive, spam, sent or trash */
      folders?: string[];
      /** Ids of labels */
      labels?: string[];
      /** true for read threads, false for unread ones */
      read?: boolean;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/inboxes/reply': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the thread */
      threadId: string;
      /** Id of the e-mail in the thread */
      emailId: string;
      /** true answers everyone */
      replyAll?: boolean;
      /** HTML body */
      html?: string;
      /** Plain text body */
      text?: string;
      /** Subject. Default: the one of the thread */
      subject?: string;
      /** Cc recipients */
      cc?: Any;
      /** Bcc recipients */
      bcc?: Any;
      /** Object store keys, or {file or url, filename, contentType, contentId} */
      attachments?: Any[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/search-threads': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Text to look for */
      query?: string;
      /** Senders */
      from?: string[];
      /** Recipients */
      to?: string[];
      /** Only threads with files */
      hasAttachment?: boolean;
      /** From this day on */
      startDate?: string;
      /** Until this day */
      endDate?: string;
      /** inbox (default), archive, spam, sent or trash */
      folders?: string[];
      /** Ids of labels */
      labels?: string[];
      /** true for read threads, false for unread ones */
      read?: boolean;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/inboxes/send-draft': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the draft */
      draftId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/update': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Name that only you see */
      name?: string;
      /** Name that people see as the sender */
      fromName?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the inbox */
      id: string;
    };
  };
  'fuse/pkg/resend/inboxes/update-thread': {
    input: {
      /** Id or e-mail address of the inbox */
      inbox: string;
      /** Id of the thread */
      threadId: string;
      /** true marks it as read */
      read?: boolean;
      /** Move it to inbox, archive, spam or trash */
      folder?: 'inbox' | 'archive' | 'spam' | 'trash';
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the thread */
      id: string;
    };
  };
  'fuse/pkg/resend/received/get': {
    input: {
      /** Id of the received e-mail, such as data.email_id of an email.received event */
      emailId: string;
      /** How html shows its images: data_uri or cid */
      htmlFormat?: 'data_uri' | 'cid';
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the e-mail */
      id: string;
      /** Sender */
      from: string;
      /** Recipients */
      to: string[];
      /** Cc recipients */
      cc: string[];
      /** Reply-To addresses */
      replyTo: string[];
      /** Subject */
      subject: string;
      /** HTML body */
      html: string;
      /** Plain text body */
      text: string;
      /** Headers */
      headers: Values;
      /** Message-ID header */
      messageId: string;
      /** Results of spf, dkim and dmarc. Check them before you trust the sender */
      authentication: Values;
      /** The files, without their content. Use get-attachment */
      attachments: Any[];
      /** Address of the raw message for a short time. Give it to http/download */
      rawUrl: string;
      /** When it came */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/received/get-attachment': {
    input: {
      /** Id of the received e-mail, such as data.email_id of an email.received event */
      emailId: string;
      /** Id of the attachment */
      attachmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the attachment */
      id: string;
      /** Address to download the file for a short time. Give it to http/download */
      downloadUrl: string;
      /** When the address stops working */
      expiresAt: string;
      /** File name */
      filename: string;
      /** Content type */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/resend/received/list': {
    input: {
      /** Only e-mails to these addresses */
      to?: string[];
      /** Received on or after this day or time */
      startDate?: string;
      /** Received on or before this day or time */
      endDate?: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/received/list-attachments': {
    input: {
      /** Id of the received e-mail, such as data.email_id of an email.received event */
      emailId: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/segments/create': {
    input: {
      /** Name of the segment */
      name: string;
      /** Rule that puts contacts in the segment by themselves, as Resend writes it */
      filter?: Values;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the segment */
      id: string;
    };
  };
  'fuse/pkg/resend/segments/delete': {
    input: {
      /** Id of the segment */
      segmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the segment */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/segments/get': {
    input: {
      /** Id of the segment */
      segmentId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the segment */
      id: string;
      /** Name */
      name: string;
      /** Rule of the segment */
      filter: Values;
      /** When it was created */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/segments/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/segments/list-contacts': {
    input: {
      /** Id of the segment */
      segmentId: string;
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/segments/update': {
    input: {
      /** Id of the segment */
      segmentId: string;
      /** Name of the segment */
      name: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the segment */
      id: string;
    };
  };
  'fuse/pkg/resend/suppressions/add': {
    input: {
      /** E-mail addresses. Any number */
      emails: string[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Ids of the suppressions */
      ids: string[];
      /** How many */
      count: number;
    };
  };
  'fuse/pkg/resend/suppressions/get': {
    input: {
      /** Id of the suppression, or the e-mail address */
      suppression: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the suppression */
      id: string;
      /** E-mail address */
      email: string;
      /** bounce, complaint or manual */
      origin: string;
      /** E-mail that caused it */
      sourceId: string;
      /** When it was added */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/suppressions/list': {
    input: {
      /** bounce, complaint or manual */
      origin?: 'bounce' | 'complaint' | 'manual';
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/suppressions/remove': {
    input: {
      /** E-mail addresses. Any number */
      emails: string[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Ids of the suppressions */
      ids: string[];
      /** How many */
      count: number;
    };
  };
  'fuse/pkg/resend/templates/create': {
    input: {
      /** Name of the template */
      name: string;
      /** HTML. Write a variable as {{{NAME}}} */
      html: string;
      /** A name of your choice that send takes instead of the id */
      alias?: string;
      /** Default sender */
      from?: string;
      /** Default subject. It can have variables */
      subject?: string;
      /** Default Reply-To addresses */
      replyTo?: Any;
      /** Plain text. Without it, Resend makes one from html */
      text?: string;
      /** Variables used in the template: {key, type, fallback_value}. Type is string, number, boolean, object or list */
      variables?: Any[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
    };
  };
  'fuse/pkg/resend/templates/delete': {
    input: {
      /** Id or alias of the template */
      template: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/templates/duplicate': {
    input: {
      /** Id or alias of the template */
      template: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the new template */
      id: string;
    };
  };
  'fuse/pkg/resend/templates/get': {
    input: {
      /** Id or alias of the template */
      template: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
      /** Name */
      name: string;
      /** Alias */
      alias: string;
      /** draft or published */
      status: string;
      /** Default sender */
      from: string;
      /** Default subject */
      subject: string;
      /** Default Reply-To addresses */
      replyTo: string[];
      /** HTML */
      html: string;
      /** Plain text */
      text: string;
      /** Variables */
      variables: Any[];
      /** Whether it has changes that are not published */
      hasUnpublished: boolean;
      /** When it was published */
      publishedAt: string;
    };
  };
  'fuse/pkg/resend/templates/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/templates/publish': {
    input: {
      /** Id or alias of the template */
      template: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
    };
  };
  'fuse/pkg/resend/templates/save': {
    input: {
      /** Name of the template */
      name: string;
      /** HTML. Write a variable as {{{NAME}}} */
      html: string;
      /** A name of your choice that send takes instead of the id */
      alias: string;
      /** Default sender */
      from?: string;
      /** Default subject. It can have variables */
      subject?: string;
      /** Default Reply-To addresses */
      replyTo?: Any;
      /** Plain text. Without it, Resend makes one from html */
      text?: string;
      /** Variables used in the template: {key, type, fallback_value}. Type is string, number, boolean, object or list */
      variables?: Any[];
      /** true leaves the change as a draft. Otherwise it is published, and send uses it at once */
      draft?: boolean;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
      /** Whether the template is new */
      created: boolean;
      /** Whether it was published */
      published: boolean;
    };
  };
  'fuse/pkg/resend/templates/update': {
    input: {
      /** Id or alias of the template */
      template: string;
      /** Name of the template */
      name?: string;
      /** HTML. Write a variable as {{{NAME}}} */
      html?: string;
      /** A name of your choice that send takes instead of the id */
      alias?: string;
      /** Default sender */
      from?: string;
      /** Default subject. It can have variables */
      subject?: string;
      /** Default Reply-To addresses */
      replyTo?: Any;
      /** Plain text. Without it, Resend makes one from html */
      text?: string;
      /** Variables used in the template: {key, type, fallback_value}. Type is string, number, boolean, object or list */
      variables?: Any[];
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the template */
      id: string;
    };
  };
  'fuse/pkg/resend/topics/create': {
    input: {
      /** Name that people see on the page where they choose what to get */
      name: string;
      /** opt_in: people get it until they leave. opt_out: only who asks gets it. It cannot change later */
      defaultSubscription: string;
      /** Description that people see */
      description?: string;
      /** public shows the topic to everyone on that page, private only to who is in it */
      visibility?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the topic */
      id: string;
    };
  };
  'fuse/pkg/resend/topics/delete': {
    input: {
      /** Id of the topic */
      topicId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the topic */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/topics/get': {
    input: {
      /** Id of the topic */
      topicId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the topic */
      id: string;
      /** Name */
      name: string;
      /** Description */
      description: string;
      /** opt_in or opt_out */
      defaultSubscription: string;
      /** public or private */
      visibility: string;
      /** When it was created */
      createdAt: string;
    };
  };
  'fuse/pkg/resend/topics/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/topics/update': {
    input: {
      /** Id of the topic */
      topicId: string;
      /** Name that people see on the page where they choose what to get */
      name?: string;
      /** Description that people see */
      description?: string;
      /** public shows the topic to everyone on that page, private only to who is in it */
      visibility?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the topic */
      id: string;
    };
  };
  'fuse/pkg/resend/webhooks/create': {
    input: {
      /** Address that gets the events, such as https://fuse.example.com/v1/hooks/resend */
      endpoint: string;
      /** Events, such as email.received, email.bounced, email.complained */
      events: string[];
      /** Id of the credential to save the secret in, as the field signingSecret. It replaces one with this id */
      credentialId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the webhook */
      id: string;
      /** Credential that has the signing secret */
      credentialId: string;
    };
  };
  'fuse/pkg/resend/webhooks/delete': {
    input: {
      /** Id of the webhook */
      webhookId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the webhook */
      id: string;
      /** Whether it was deleted */
      deleted: boolean;
    };
  };
  'fuse/pkg/resend/webhooks/get': {
    input: {
      /** Id of the webhook */
      webhookId: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the webhook */
      id: string;
      /** Address */
      endpoint: string;
      /** Events */
      events: string[];
      /** enabled or disabled */
      status: string;
    };
  };
  'fuse/pkg/resend/webhooks/list': {
    input: {
      /** How many to return, 1 to 100. Resend's default is 20 */
      limit?: number;
      /** Return the page after this id. Map it from next of the page before */
      after?: string;
      /** Return the page before this id */
      before?: string;
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** The items, with the field names of Resend */
      items: Any[];
      /** How many items this page has */
      count: number;
      /** Whether there are more after this page */
      hasMore: boolean;
      /** Id to give as after to get the next page. Empty on the last one */
      next: string;
    };
  };
  'fuse/pkg/resend/webhooks/update': {
    input: {
      /** Id of the webhook */
      webhookId: string;
      /** Address that gets the events, such as https://fuse.example.com/v1/hooks/resend */
      endpoint?: string;
      /** Events, such as email.received, email.bounced, email.complained */
      events?: string[];
      /** enabled or disabled */
      status?: 'enabled' | 'disabled';
      /** Resend API key. Map it from a credential */
      apiKey: string;
    };
    output: {
      /** Id of the webhook */
      id: string;
    };
  };
  'fuse/pkg/sftp/delete': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Path on the server */
      path: string;
      /** Time limit in seconds (default 120, max 900) */
      timeout?: number;
    };
    output: {
      /** Path of the deleted file */
      path: string;
    };
  };
  'fuse/pkg/sftp/get': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Path on the server */
      path: string;
      /** Object store key to save the file to. When empty the file is returned inline (up to 1 MiB) */
      file?: string;
      /** Time limit in seconds (default 120, max 900) */
      timeout?: number;
    };
    output: {
      /** Object store key the file was saved to */
      file: string;
      /** The file as text, when no file key was given and it is UTF-8 */
      content: string;
      /** The file as base64, when no file key was given and it is binary */
      contentBase64: string;
      /** File name */
      name: string;
      /** Content type, from the file name */
      contentType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/sftp/list': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Path on the server */
      path: string;
      /** Only names that match, e.g. *.xml */
      pattern?: string;
      /** Maximum entries to return (default 1000) */
      limit?: number;
      /** Time limit in seconds (default 120, max 900) */
      timeout?: number;
    };
    output: {
      /** Entries sorted by name: name, path, type (file, dir or other), size, modified */
      entries: Any[];
      /** Number of entries returned */
      count: number;
      /** True when there are more entries than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/sftp/move': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Path on the server */
      path: string;
      /** New path on the server */
      to: string;
      /** Create the missing folders of the path (default false) */
      createDirs?: boolean;
      /** Replace a file that already exists (default false) */
      overwrite?: boolean;
      /** Time limit in seconds (default 120, max 900) */
      timeout?: number;
    };
    output: {
      /** New path of the file */
      path: string;
    };
  };
  'fuse/pkg/sftp/put': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Path on the server */
      path: string;
      /** Object store key of the data to upload */
      file?: string;
      /** Inline text to upload, used when file is not set */
      content?: string;
      /** Inline base64 to upload, used when file and content are not set */
      contentBase64?: string;
      /** Create the missing folders of the path (default false) */
      createDirs?: boolean;
      /** Replace a file that already exists (default false) */
      overwrite?: boolean;
      /** Time limit in seconds (default 120, max 900) */
      timeout?: number;
    };
    output: {
      /** Path written */
      path: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/sheet/csv-read': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. imports/clients.csv) */
      file?: string;
      /** Inline CSV text, used when file is not set */
      content?: string;
      /** First row holds the column names. Rows are objects when true, lists when false */
      header?: boolean;
      /** Maximum rows to read (default 10000). With output file: default every row */
      limit?: number;
      /** values (default) returns the rows. file writes them to a file and returns rowsFile, for sets of rows too large to pass between nodes. It needs a header */
      output?: 'values' | 'file';
      /** With output file: key to keep the file of rows under. Default: a temporary file, deleted with the execution */
      rowsKey?: string;
      /** Field delimiter: , (default), ; or \t */
      delimiter?: string;
      /** Text encoding: utf-8 (default), latin1 (ISO-8859-1) or windows-1252 */
      encoding?: 'utf-8' | 'latin1' | 'windows-1252';
    };
    output: {
      /** Rows read: objects keyed by column when header is true, lists otherwise */
      rows: Any[];
      /** Column names from the header row */
      columns: string[];
      /** Number of rows returned */
      count: number;
      /** True when the file has more rows than limit, or more than 1,000,000 cells */
      truncated: boolean;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/sheet/csv-write': {
    input: {
      /** Rows to write: objects (keys are columns) or lists of cells */
      rows: Any[];
      /** Column order for object rows. Default: every key, sorted */
      columns?: string[];
      /** First row holds the column names. Rows are objects when true, lists when false */
      header?: boolean;
      /** Object store key to write to. When empty the CSV is returned inline in content */
      file?: string;
      /** Prefix cells that start with = + - @ with a quote, so spreadsheet apps do not run them as formulas. Set false to write values as they are */
      escapeFormulas?: boolean;
      /** Field delimiter: , (default), ; or \t */
      delimiter?: string;
      /** Text encoding: utf-8 (default), latin1 (ISO-8859-1) or windows-1252 */
      encoding?: 'utf-8' | 'latin1' | 'windows-1252';
    };
    output: {
      /** Key the file was written to */
      file: string;
      /** The CSV text, when no file was given */
      content: string;
      /** Number of rows written, without the header */
      count: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/sheet/xlsx-read': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. imports/clients.csv) */
      file?: string;
      /** Inline XLSX as base64, used when file is not set */
      contentBase64?: string;
      /** Sheet to read. Default: the first sheet */
      sheet?: string;
      /** Cells to read, e.g. A1:D100. The header row is the first row of the range */
      range?: string;
      /** First row holds the column names. Rows are objects when true, lists when false */
      header?: boolean;
      /** Maximum rows to read (default 10000) */
      limit?: number;
    };
    output: {
      /** Rows read: objects keyed by column when header is true, lists otherwise */
      rows: Any[];
      /** Column names from the header row */
      columns: string[];
      /** Number of rows returned */
      count: number;
      /** True when the file has more rows than limit, or more than 1,000,000 cells */
      truncated: boolean;
    };
  };
  'fuse/pkg/sheet/xlsx-sheets': {
    input: {
      /** Object store key of the file, relative to files/ (e.g. imports/clients.csv) */
      file?: string;
      /** Inline XLSX as base64, used when file is not set */
      contentBase64?: string;
    };
    output: {
      /** Sheet names in workbook order */
      sheets: string[];
    };
  };
  'fuse/pkg/sheet/xlsx-write': {
    input: {
      /** Rows to write: objects (keys are columns) or lists of cells */
      rows: Any[];
      /** Column order for object rows. Default: every key, sorted */
      columns?: string[];
      /** First row holds the column names. Rows are objects when true, lists when false */
      header?: boolean;
      /** Sheet to write to, created when missing (default Sheet1) */
      sheet?: string;
      /** Object store key to write to. When empty the workbook is returned inline in contentBase64 */
      file?: string;
      /** Append the rows after the last used row of an existing file (no header is written) */
      append?: boolean;
      /** Excel format code of columns by name, e.g. {"total": "#,##0.00", "due": "dd/mm/yyyy"}. Text such as 12.5 or 2026-12-23 becomes a number or a date */
      formats?: Values;
      /** On a new sheet, fit the column widths, and make the header bold, always in view and with filters */
      style?: boolean;
    };
    output: {
      /** Key the workbook was written to */
      file: string;
      /** The workbook as base64, when no file was given */
      contentBase64: string;
      /** Sheet written */
      sheet: string;
      /** Number of rows written, without the header */
      count: number;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/sql/create-table': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** Name of the table, e.g. products or sales.products */
      table: string;
      /** Data model of a row, e.g. product or product@2 */
      dataModel: string;
      /** Fields that identify a row, e.g. ["code"] or ["code", "validFrom"] */
      key: string[];
      /** Timeout in seconds */
      timeout?: number;
      /** Refuse to run. Map it from the credential to make a connection read-only */
      readOnly?: boolean;
      /** When the table exists without some fields of the model: fail (default) or add the columns */
      onChange?: 'fail' | 'add';
      /** Only return the statements */
      dryRun?: boolean;
    };
    output: {
      /** True when the table did not exist */
      created: boolean;
      /** What an existing table lacks */
      changes: string[];
      /** SQL that ran or, with dryRun, that would run */
      statements: string[];
    };
  };
  'fuse/pkg/sql/exec': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** SQL with placeholders: $1, $2 on postgres, ? on mysql */
      sql: string;
      /** Values bound to the placeholders, in order */
      args?: Any[];
      /** Timeout in seconds */
      timeout?: number;
      /** Refuse to run. Map it from the credential to make a connection read-only */
      readOnly?: boolean;
    };
    output: {
      /** Rows changed by the statement */
      rowsAffected: number;
      /** Last inserted id, on mysql */
      lastInsertId: number;
    };
  };
  'fuse/pkg/sql/find-rows': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** Name of the table, e.g. products or sales.products */
      table: string;
      /** Data model of a row, e.g. product or product@2 */
      dataModel: string;
      /** Fields that identify a row, e.g. ["code"] or ["code", "validFrom"] */
      key: string[];
      /** Timeout in seconds */
      timeout?: number;
      /** Filter, e.g. {"code": {"startsWith": "84"}}. Every row when empty */
      where?: Values;
      /** Fields to return. All of them when empty */
      select?: string[];
      /** Fields to sort by, e.g. [{"field": "validFrom", "desc": true}] */
      sort?: Values[];
      /** Rows of a page, up to 1000 */
      limit?: number;
      /** nextCursor of the page before */
      cursor?: string;
      /** Also count all rows that fit the filter */
      total?: boolean;
    };
    output: {
      /** Objects of the data model */
      rows: Values[];
      /** Number of rows in this page */
      count: number;
      /** Set as cursor to read the next page. Empty on the last one */
      nextCursor: string;
      /** All rows that fit the filter, when asked for */
      total: number;
    };
  };
  'fuse/pkg/sql/load-rows': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** Name of the table, e.g. products or sales.products */
      table: string;
      /** Data model of a row, e.g. product or product@2. Default: the one in rowsFile */
      dataModel?: string;
      /** Fields that identify a row, e.g. ["code"] or ["code", "validFrom"] */
      key: string[];
      /** Timeout of each batch, in seconds */
      timeout?: number;
      /** Refuse to run. Map it from the credential to make a connection read-only */
      readOnly?: boolean;
      /** The rowsFile output of the node that wrote the rows, such as sql/query or sheet/csv-read with output file */
      rowsFile: Values;
    };
    output: {
      /** Number of rows in the file, all saved */
      count: number;
    };
  };
  'fuse/pkg/sql/query': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** SQL with placeholders: $1, $2 on postgres, ? on mysql */
      sql: string;
      /** Values bound to the placeholders, in order */
      args?: Any[];
      /** Timeout in seconds */
      timeout?: number;
      /** Maximum rows returned (default 1000). With output file: default every row */
      limit?: number;
      /** values (default) returns the rows. file writes them to a file and returns rowsFile, for sets of rows too large to pass between nodes */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
      /** Data model each row becomes, e.g. customer or customer@2. Name columns after its fields, with dots for nested ones: city AS "address.city" */
      dataModel?: string;
    };
    output: {
      /** Rows as objects keyed by column name. Not set with output file */
      rows: Values[];
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Column names in result order */
      columns: string[];
      /** Number of rows returned */
      count: number;
      /** True when the query had more rows than limit */
      truncated: boolean;
    };
  };
  'fuse/pkg/sql/save-rows': {
    input: {
      /** Database engine: postgres (default) or mysql */
      driver?: 'postgres' | 'mysql';
      /** Connection string. Map it from a credential, never type it in the schema */
      dsn: string;
      /** Name of the table, e.g. products or sales.products */
      table: string;
      /** Data model of a row, e.g. product or product@2 */
      dataModel: string;
      /** Fields that identify a row, e.g. ["code"] or ["code", "validFrom"] */
      key: string[];
      /** Timeout in seconds */
      timeout?: number;
      /** Refuse to run. Map it from the credential to make a connection read-only */
      readOnly?: boolean;
      /** Objects of the data model. A name with dots, such as address.city, also works */
      rows: Values[];
    };
    output: {
      /** Number of rows saved */
      count: number;
    };
  };
  'fuse/pkg/ssh/exec': {
    input: {
      /** Server name or address */
      host: string;
      /** Server port (default 22) */
      port?: number;
      /** User to sign in as */
      username: string;
      /** The server's public host key (a line from ssh-keyscan) or its SHA256 fingerprint. One per line when there are several */
      hostKey: string;
      /** Password. Only from a credential or secret */
      password?: string;
      /** Private key in PEM or OpenSSH format. Only from a credential or secret */
      privateKey?: string;
      /** Passphrase of the private key. Only from a credential or secret */
      passphrase?: string;
      /** Command to run. It must be written in the schema: values go in args */
      command: string;
      /** Arguments added after the command, each one quoted for a POSIX shell */
      args?: Any[];
      /** Text sent to the command's standard input */
      stdin?: string;
      /** Object store key of a file sent to standard input */
      stdinFile?: string;
      /** Succeed even when the exit code is not 0 (default false) */
      allowFailure?: boolean;
      /** Time limit in seconds (default 60) */
      timeout?: number;
    };
    output: {
      /** Exit code of the command */
      exitCode: number;
      /** Standard output */
      stdout: string;
      /** Standard error */
      stderr: string;
      /** True when the output was longer than the limit and was cut */
      truncated: boolean;
      /** How long the command took */
      durationMs: number;
    };
  };
  'fuse/pkg/stats/correlation': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Two or more fields with numbers */
      fields: string[];
      /** pearson (default) looks for a straight line, spearman only for the same order */
      method?: 'pearson' | 'spearman';
    };
    output: {
      /** Each pair of fields, as {a, b, value}, strongest first. value goes from -1 to 1, and is null when a field never changes */
      pairs: Any[];
      /** Number of items used */
      count: number;
      /** Items left out because one of the fields has no value */
      skipped: number;
    };
  };
  'fuse/pkg/stats/describe': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Fields to describe. Default: every field that holds only numbers */
      fields?: string[];
    };
    output: {
      /** For each field: field, count, missing, sum, mean, std, min, p25, median, p75, p95 and max */
      fields: Any[];
      /** Number of items */
      count: number;
    };
  };
  'fuse/pkg/stats/histogram': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with the numbers to count */
      field: string;
      /** In how many ranges of the same width, from 1 to 1000 */
      bins?: number;
    };
    output: {
      /** The ranges, as {from, to, count}. A range holds from and not to, except the last one, which holds both */
      bins: Any[];
      /** Number of values counted */
      count: number;
      /** Number of items without a value */
      missing: number;
    };
  };
  'fuse/pkg/stats/matrix': {
    input: {
      /** multiply (a times b), transpose, inverse, determinant or solve (finds x where a times x is b) */
      op: 'multiply' | 'transpose' | 'inverse' | 'determinant' | 'solve';
      /** A matrix as a list of rows, e.g. [[1, 2], [3, 4]] */
      a: Any[];
      /** The second matrix, for multiply and solve */
      b?: Any[];
    };
    output: {
      /** A matrix as a list of rows, or a number for determinant */
      result: Any;
    };
  };
  'fuse/pkg/stats/optimize': {
    input: {
      /** maximize (default) or minimize */
      goal?: 'maximize' | 'minimize';
      /** What each unit of a variable is worth, as {variable: number}, e.g. {"tables": 40, "chairs": 25} */
      objective: Values;
      /** The limits: a list of {terms, op, value}, e.g. {"terms": {"tables": 3, "chairs": 1}, "op": "<=", "value": 120}. op is <=, >= or =. name is optional */
      constraints: Any[];
      /** Smallest and largest value of a variable, as {variable: {min, max}}. min is 0 by default */
      bounds?: Values;
    };
    output: {
      /** The best value of each variable. They can have decimals */
      values: Values;
      /** The objective with these values */
      total: number;
      /** For each constraint: name, used and slack, which is how much is left of it */
      constraints: Any[];
    };
  };
  'fuse/pkg/stats/outliers': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with the numbers to check */
      field: string;
      /** iqr (default) compares with the middle half of the values, zscore with the mean and the standard deviation */
      method?: 'iqr' | 'zscore';
      /** How far is too far. Default 1.5 for iqr, 3 for zscore */
      factor?: number;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
      /** Items below this are returned */
      low: number;
      /** Items above this are returned */
      high: number;
    };
  };
  'fuse/pkg/stats/predict': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** The model output of regression */
      model: Values;
      /** Field that receives the prediction. Default: predicted_ and the name of the target */
      as?: string;
      /** values (default) returns items. file writes them to a file and returns rowsFile */
      output?: 'values' | 'file';
      /** With output file: key to keep the file under. Default: a temporary file, deleted with the execution */
      file?: string;
    };
    output: {
      /** The resulting list */
      items: Any[];
      /** Number of items in the resulting list */
      count: number;
      /** With output file: the reference to the rows, for the next node */
      rowsFile: Values;
    };
  };
  'fuse/pkg/stats/regression': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field to explain, e.g. price */
      target: string;
      /** Fields that explain it, e.g. area, rooms */
      features: string[];
    };
    output: {
      /** The fitted line, as {target, intercept, coefficients}, for predict */
      model: Values;
      /** For each feature: field, coefficient, stdError, tValue and pValue */
      features: Any[];
      /** Share of the changes of target that the line explains, up to 1 */
      r2: number;
      /** r2 corrected for the number of features */
      adjustedR2: number;
      /** Typical distance between target and the line */
      residualStd: number;
      /** Number of items used */
      count: number;
      /** Items left out because one of the fields has no value */
      skipped: number;
    };
  };
  'fuse/pkg/stats/t-test': {
    input: {
      /** The list to work on. Required without rowsFile */
      items?: Any[];
      /** Instead of items: the rowsFile output of an earlier node, for sets of rows too large to pass as values */
      rowsFile?: Values;
      /** Field with the numbers to compare */
      field: string;
      /** Field that says which group an item is in. It must have two values, e.g. before and after */
      groupBy: string;
    };
    output: {
      /** The two groups, as {group, count, mean, std} */
      groups: Any[];
      /** Mean of the second group minus the mean of the first */
      difference: number;
      /** The difference in standard errors. Null when it cannot be computed */
      tValue: number;
      /** Degrees of freedom */
      freedom: number;
      /** Chance of a difference at least this large when both groups have the same mean. Below 0.05 it is usually called significant */
      pValue: number;
    };
  };
  'fuse/pkg/telegram/answer-callback-query': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** callback_query.id from the update */
      callbackQueryId: string;
      /** Notification shown to the user */
      text?: string;
      /** Show an alert instead of a notification */
      showAlert?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** The Bot API result */
      result: Any;
    };
  };
  'fuse/pkg/telegram/delete-message': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Chat id (number) or @channel username */
      chatId: Any;
      /** Message id */
      messageId: number;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** The Bot API result */
      result: Any;
    };
  };
  'fuse/pkg/telegram/delete-webhook': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Drop queued updates */
      dropPendingUpdates?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** The Bot API result */
      result: Any;
    };
  };
  'fuse/pkg/telegram/download-file': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** file_id from a message (photo, document, voice, ...) */
      fileId: string;
      /** Object store key to save to. Default: telegram/<file_unique_id>/<name> */
      file?: string;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Object store key of the saved file */
      file: string;
      /** Size in bytes */
      size: number;
      /** Telegram's file path */
      filePath: string;
    };
  };
  'fuse/pkg/telegram/edit-message-text': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Chat id (number) or @channel username */
      chatId: Any;
      /** Message id */
      messageId: number;
      /** Message text */
      text: string;
      /** MarkdownV2, HTML or Markdown */
      parseMode?: 'MarkdownV2' | 'HTML' | 'Markdown';
      /** Keyboard, e.g. {"inline_keyboard": [[{"text": "Yes", "callback_data": "yes"}]]} */
      replyMarkup?: Values;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Id of the sent or edited message */
      messageId: number;
      /** The Bot API result */
      result: Values;
    };
  };
  'fuse/pkg/telegram/get-me': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** The Bot API result */
      result: Any;
    };
  };
  'fuse/pkg/telegram/get-updates': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** nextOffset from the previous call, to confirm earlier updates */
      offset?: number;
      /** Maximum updates, 1 to 100 */
      limit?: number;
      /** Long polling: seconds to wait for an update (0 to 50) */
      wait?: number;
      /** Update types to receive */
      allowedUpdates?: string[];
    };
    output: {
      /** Updates, oldest first */
      updates: Values[];
      /** Number of updates */
      count: number;
      /** Offset for the next call */
      nextOffset: number;
    };
  };
  'fuse/pkg/telegram/send-document': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** URL or Telegram file_id of the document. Or set file */
      document?: string;
      /** Object store key of the file to upload, relative to files/ */
      file?: string;
      /** Chat id (number) or @channel username */
      chatId: Any;
      /** Caption */
      caption?: string;
      /** MarkdownV2, HTML or Markdown */
      parseMode?: 'MarkdownV2' | 'HTML' | 'Markdown';
      /** Keyboard, e.g. {"inline_keyboard": [[{"text": "Yes", "callback_data": "yes"}]]} */
      replyMarkup?: Values;
      /** Message to reply to */
      replyToMessageId?: number;
      /** Send without sound */
      disableNotification?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Id of the sent or edited message */
      messageId: number;
      /** The Bot API result */
      result: Values;
    };
  };
  'fuse/pkg/telegram/send-message': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Chat id (number) or @channel username */
      chatId: Any;
      /** Message text */
      text: string;
      /** MarkdownV2, HTML or Markdown */
      parseMode?: 'MarkdownV2' | 'HTML' | 'Markdown';
      /** Keyboard, e.g. {"inline_keyboard": [[{"text": "Yes", "callback_data": "yes"}]]} */
      replyMarkup?: Values;
      /** Message to reply to */
      replyToMessageId?: number;
      /** Send without sound */
      disableNotification?: boolean;
      /** Hide the link preview */
      disableLinkPreview?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Id of the sent or edited message */
      messageId: number;
      /** The Bot API result */
      result: Values;
    };
  };
  'fuse/pkg/telegram/send-photo': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** URL or Telegram file_id of the photo. Or set file */
      photo?: string;
      /** Object store key of the file to upload, relative to files/ */
      file?: string;
      /** Chat id (number) or @channel username */
      chatId: Any;
      /** Caption */
      caption?: string;
      /** MarkdownV2, HTML or Markdown */
      parseMode?: 'MarkdownV2' | 'HTML' | 'Markdown';
      /** Keyboard, e.g. {"inline_keyboard": [[{"text": "Yes", "callback_data": "yes"}]]} */
      replyMarkup?: Values;
      /** Message to reply to */
      replyToMessageId?: number;
      /** Send without sound */
      disableNotification?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Id of the sent or edited message */
      messageId: number;
      /** The Bot API result */
      result: Values;
    };
  };
  'fuse/pkg/telegram/set-webhook': {
    input: {
      /** Bot token from BotFather. Map it from a credential */
      token: string;
      /** Public URL of the workflow's webhook, e.g. https://engine.example.com/v1/hooks/telegram/support */
      url: string;
      /** Secret Telegram sends in X-Telegram-Bot-Api-Secret-Token. Generated when empty */
      secretToken?: string;
      /** Update types to receive, e.g. ["message", "callback_query"] */
      allowedUpdates?: string[];
      /** Drop queued updates */
      dropPendingUpdates?: boolean;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** The secret token in use. Save it as the webhook trigger's secret */
      secretToken: string;
      /** The Bot API result */
      result: Any;
    };
  };
  'fuse/pkg/whatsapp/connect': {
    input: {
      /** Code returned by Embedded Signup (FB.login with your configuration id) */
      code: string;
      /** Meta app id */
      appId: string;
      /** Meta app secret. Map it from a credential */
      appSecret: string;
      /** Credential to save the connection in */
      credentialId?: string;
      /** WhatsApp Business account id from the Embedded Signup session event. Found from the token when empty */
      wabaId?: string;
      /** Phone number id from the session event. The first number of the account when empty */
      phoneNumberId?: string;
      /** Redirect URI, only if the login used one */
      redirectUri?: string;
      /** Six digit PIN to register the number on the Cloud API (new numbers only) */
      pin?: string;
      /** Graph API version */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Credential holding token, wabaId, phoneNumberId and appSecret */
      credentialId: string;
      /** WhatsApp Business account id */
      wabaId: string;
      /** Business phone number id */
      phoneNumberId: string;
      /** The phone number */
      displayPhoneNumber: string;
    };
  };
  'fuse/pkg/whatsapp/download-media': {
    input: {
      /** Access token. Map it from the WhatsApp credential */
      token: string;
      /** Media id from an inbound message (image.id, document.id, ...) */
      mediaId: string;
      /** Object store key to save to. Default: whatsapp/<mediaId>/<name> */
      file?: string;
      /** Graph API version */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
    };
    output: {
      /** Object store key of the saved media */
      file: string;
      /** MIME type */
      mimeType: string;
      /** Size in bytes */
      size: number;
    };
  };
  'fuse/pkg/whatsapp/mark-read': {
    input: {
      /** Access token. Map it from the credential saved by connect */
      token: string;
      /** Business phone number id. Map it from the same credential */
      phoneNumberId: string;
      /** Graph API version (default v26.0) */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
      /** wamid of the received message */
      messageId: string;
    };
    output: {
      /** The Graph API answer */
      result: Values;
    };
  };
  'fuse/pkg/whatsapp/send-interactive': {
    input: {
      /** Access token. Map it from the credential saved by connect */
      token: string;
      /** Business phone number id. Map it from the same credential */
      phoneNumberId: string;
      /** Graph API version (default v26.0) */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
      /** Recipient phone number with country code, e.g. 5541999999999 */
      to: string;
      /** Body text, used with buttons or sections */
      body?: string;
      /** Up to 3 reply buttons: [{"id": "yes", "title": "Yes"}] */
      buttons?: Values[];
      /** List button label, used with sections */
      button?: string;
      /** List sections: [{"title": "...", "rows": [{"id": "a", "title": "A"}]}] */
      sections?: Values[];
      /** Header text */
      header?: string;
      /** Footer text */
      footer?: string;
      /** Raw interactive object, used as is when set */
      interactive?: Values;
      /** Message id (wamid) to reply to */
      replyTo?: string;
    };
    output: {
      /** The wamid of the sent message */
      messageId: string;
      /** The number as WhatsApp writes it, which is the from of the answers */
      waId: string;
      /** The Graph API answer */
      result: Values;
    };
  };
  'fuse/pkg/whatsapp/send-media': {
    input: {
      /** Access token. Map it from the credential saved by connect */
      token: string;
      /** Business phone number id. Map it from the same credential */
      phoneNumberId: string;
      /** Graph API version (default v26.0) */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
      /** Recipient phone number with country code, e.g. 5541999999999 */
      to: string;
      /** image, document, audio, video or sticker */
      type?: 'image' | 'document' | 'audio' | 'video' | 'sticker';
      /** Public URL of the media */
      link?: string;
      /** Id of media already uploaded */
      mediaId?: string;
      /** Object store key of the file to upload, relative to files/ */
      file?: string;
      /** Caption (image, video, document) */
      caption?: string;
      /** File name shown for a document */
      filename?: string;
      /** Message id (wamid) to reply to */
      replyTo?: string;
    };
    output: {
      /** The wamid of the sent message */
      messageId: string;
      /** The number as WhatsApp writes it, which is the from of the answers */
      waId: string;
      /** The Graph API answer */
      result: Values;
    };
  };
  'fuse/pkg/whatsapp/send-template': {
    input: {
      /** Access token. Map it from the credential saved by connect */
      token: string;
      /** Business phone number id. Map it from the same credential */
      phoneNumberId: string;
      /** Graph API version (default v26.0) */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
      /** Recipient phone number with country code, e.g. 5541999999999 */
      to: string;
      /** Approved template name */
      template: string;
      /** Template language code, exactly as approved (e.g. pt_BR, en_US) */
      language: string;
      /** Body variables {{1}}, {{2}}, ... in order. Use components for headers and buttons */
      variables?: Any[];
      /** Raw template components, as in the Cloud API */
      components?: Values[];
      /** Message id (wamid) to reply to */
      replyTo?: string;
    };
    output: {
      /** The wamid of the sent message */
      messageId: string;
      /** The number as WhatsApp writes it, which is the from of the answers */
      waId: string;
      /** The Graph API answer */
      result: Values;
    };
  };
  'fuse/pkg/whatsapp/send-text': {
    input: {
      /** Access token. Map it from the credential saved by connect */
      token: string;
      /** Business phone number id. Map it from the same credential */
      phoneNumberId: string;
      /** Graph API version (default v26.0) */
      apiVersion?: string;
      /** Timeout in seconds */
      timeout?: number;
      /** Recipient phone number with country code, e.g. 5541999999999 */
      to: string;
      /** Message text (up to 4096 characters) */
      text: string;
      /** Show a preview of the first link */
      previewUrl?: boolean;
      /** Message id (wamid) to reply to */
      replyTo?: string;
    };
    output: {
      /** The wamid of the sent message */
      messageId: string;
      /** The number as WhatsApp writes it, which is the from of the answers */
      waId: string;
      /** The Graph API answer */
      result: Values;
    };
  };
  'system/foreach': {
    input: {
      /** Array of items to iterate over */
      items: Any[];
      /** Number of items per batch (1 = item-by-item) */
      batchSize?: number;
      /** Max concurrent batches running at once (1 = sequential) */
      concurrency?: number;
    };
    output: {
      /** Current item (when batchSize=1) */
      item: Any;
      /** Current batch (when batchSize>1) */
      batch: Any[];
      /** Current index / batch number (0-based) */
      index: number;
      /** Total number of items */
      total: number;
      /** True if this is the last item/batch */
      isLast: boolean;
      /** Aggregated results from all iterations (available on the done edge) */
      results: Any[];
    };
  };
  'system/respond': {
    input: {
      /** HTTP status of the reply (default 200) */
      status?: number;
      /** HTTP headers of the reply */
      headers?: Values;
      /** Body of the reply, sent as JSON */
      body?: Any;
    } & Values;
    output: {
      /** HTTP status of the reply */
      status: number;
      /** HTTP headers of the reply */
      headers: Values;
      /** Body of the reply */
      body: Any;
    };
  };
  'system/resume': {
    input: {
      /** The key that the waiting workflow gave to system/wait, such as 'phone:5541999999999'. Text or a number */
      key: Any;
      /** What system/wait returns in data. A value that is not an object comes in data.value */
      data?: Any;
      /** Answer every workflow that waits for the key, not only the one that began to wait last */
      all?: boolean;
      /** Fail when no workflow waits for the key, so that the retry of the node tries again */
      required?: boolean;
    };
    output: {
      /** Whether a workflow was waiting and got the data */
      resumed: boolean;
      /** How many workflows got the data */
      count: number;
      /** The workflows that got the data */
      workflowIds: string[];
    };
  };
  'system/sleep': {
    input: {
      /** Duration to sleep (e.g., '5s', '1h30m') */
      duration: string;
      /** Human-readable reason for the delay */
      reason?: string;
    };
    output: {
      /** Actual duration slept */
      sleptFor: string;
    };
  };
  'system/start': {
    input: {};
    output: {};
  };
  'system/subworkflow': {
    input: {
      /** Schema ID of the workflow to execute */
      schemaId: string;
      /** Input data to pass to the sub-workflow trigger */
      input?: Values;
      /** If true, don't wait for completion */
      async?: boolean;
    };
    output: {
      /** ID of the spawned sub-workflow */
      workflowId: string;
      /** Final status of the sub-workflow */
      status: string;
      /** Output data from the sub-workflow */
      output: Values;
      /** Why the step failed, when it did */
      error: string;
    };
  };
  'system/wait': {
    input: {
      /** Max wait time (e.g., '30s', '24h'). 0 = no timeout */
      timeout?: string;
      /** Expression over data, such as data.order == 7. Other answers are refused and the wait goes on */
      filter?: string;
      /** What the answer is found by, such as 'phone:5541999999999', for system/resume and the API. Text or a number */
      key?: Any;
    };
    output: {
      /** Data from the resolving event */
      data: Values;
      /** Whether the wait timed out */
      timedOut: boolean;
    };
  };
}
