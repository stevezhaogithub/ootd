export interface RunResult {
  stdout: string;
  images: string[]; // base64-encoded PNGs
  error: string | null;
}

export type WorkerOutbound =
  | { type: "ready"; error?: string }
  | ({ type: "result"; id: number } & RunResult);

export type WorkerInbound =
  | { type: "init" }
  | { type: "run"; id: number; code: string };
