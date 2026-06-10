// Responder: subscribes to the "ping" subject and replies with pong + a dice roll.
// This is the "service" side of NATS request-reply.
import { connect, StringCodec } from 'nats';

const NATS_URL = process.env.NATS_URL || 'nats://127.0.0.1:4222';

async function main() {
  // One connection to the broker (not to any service URL).
  const nc = await connect({ servers: NATS_URL });
  const sc = StringCodec();
  console.log(`[responder] connected to ${NATS_URL}, listening on subject "ping"`);

  // Subscribe to the subject. Every request published to "ping" lands here.
  const sub = nc.subscribe('ping');

  for await (const msg of sub) {
    const asked = msg.data.length ? sc.decode(msg.data) : '(empty)';
    const roll = 1 + Math.floor(Math.random() * 6);
    const askedForARoll = asked.includes('roll');
    const rollMessage = askedForARoll ? `You rolled a ${roll}` : 'No roll requested';

    const reply = `
    pong @ ${new Date().toISOString()} 
    > You: ${asked}
    > Responder: ${rollMessage} 
    `;

    // msg.respond publishes back to the auto-generated reply inbox (msg.reply).
    // Try `nats sub ">"` in another terminal to SEE that _INBOX.* subject fly by.
    if (msg.reply) {
      msg.respond(sc.encode(reply));
      console.log(`[responder] replied via ${msg.reply}: ${rollMessage}`);
    } else {
      console.log('[responder] got a message with no reply subject (fire-and-forget)');
    }
  }
}

main().catch((err) => {
  console.error('[responder] fatal:', err.message);
  process.exit(1);
});
