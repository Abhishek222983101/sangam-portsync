/// <reference lib="webworker" />
import { SimRunner } from "./runner";
import type { WorkerOut } from "./protocol";

const post = (m: WorkerOut) => (self as unknown as Worker).postMessage(m);
const runner = new SimRunner(post);
let proofTimer: ReturnType<typeof setTimeout> | undefined;

function pump() {
  proofTimer = undefined;
  if (runner.pumpProof()) proofTimer = setTimeout(pump, 0); // one seed at a time; yields so cancel messages get through
}
self.onmessage = (e: MessageEvent) => {
  runner.handle(e.data, performance.now());
  if (runner.proofActive && proofTimer === undefined) proofTimer = setTimeout(pump, 0);
};
setInterval(() => runner.tick(performance.now()), 50);
runner.handle({ type: "init", seed: 1, policy: "conductor" }, performance.now());
