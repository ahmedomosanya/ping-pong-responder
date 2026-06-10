// Requester: sends a request on "ping" and prints the reply.
// This is the "client" side of NATS request-reply.
import { connect, StringCodec } from 'nats';

const NATS_URL = process.env.NATS_URL || 'nats://127.0.0.1:4222';
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 5000);

async function main() {
  const message = process.argv.slice(2).join(' ') || 'hello from requester';
  const nc = await connect({ servers: NATS_URL });
  const sc = StringCodec();

  try {
    // request() = publish to "ping" with a temporary reply inbox, then await the answer.
    const reply = await nc.request('ping', sc.encode(message), { timeout: TIMEOUT_MS });
    console.log('[requester] got reply:', sc.decode(reply.data));
  } catch (err) {
    // No responder / too slow / broker down all surface here instead of hanging.
    console.error(`[requester] request failed (${err.code || err.name}): ${err.message}`);
    process.exitCode = 1;
  } finally {
    await nc.drain(); // graceful shutdown: finish in-flight, then close.
  }
}

main().catch((err) => {
  console.error('[requester] fatal:', err.message);
  process.exit(1);
});
