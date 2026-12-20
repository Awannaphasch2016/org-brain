import type { ErrorEvent, Event, TransactionEvent } from "@sentry/node";

export const GEN_AI_CONTENT: Readonly<{ inputs: false; outputs: false }>;
export const PHASE_WATCH_MONITOR: Readonly<{
  slug: string;
  config: Readonly<{ schedule: Readonly<{ type: "crontab"; value: string }>; checkinMargin: number; maxRuntime: number; timezone: string }>;
}>;
export function scrubEvent<T extends Event>(event: T): T;
export function sentryOptions(env?: Record<string, string | undefined>): {
  dsn: string | undefined;
  enabled: boolean;
  environment: string;
  release: string | undefined;
  tracesSampleRate: number;
  sendDefaultPii: boolean;
  dataCollection: { genAI: { inputs: boolean; outputs: boolean } };
  beforeSend: (event: ErrorEvent) => ErrorEvent;
  beforeSendTransaction: (event: TransactionEvent) => TransactionEvent;
};
