# worker/

Runs the engine in a Web Worker so the page stays smooth. `protocol.ts` holds the zod-validated messages, `client.ts` is the main-thread side, `sim.worker.ts` the worker.
