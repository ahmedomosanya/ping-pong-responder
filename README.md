# ping-pong-responder

A tiny NATS **request-reply** demo to exercise concepts: broker, subjects,
the reply inbox, the codec, and request timeouts.

## What it shows

- A **responder** subscribes to the `ping` subject and replies with `pong`, a timestamp, and a dice roll if the message contains the word "roll".
- A **requester** sends a request on `ping` and prints the reply.
- Request-reply is really just two pub/sub messages stitched together with a temporary **reply inbox** (`_INBOX.*`).

## Prerequisites

Run a local NATS broker (Docker):

```bash
docker run -p 4222:4222 nats:latest
```

Optionally install the NATS CLI to watch messages fly by:

```bash
brew install nats-io/nats-tools/nats
```

## Run it

```bash
npm install

# Terminal 1: start the responder
npm run responder

# Terminal 2: send a ping (optionally pass a message)
npm run ping
npm run ping "what's the roll?"
```

## See the reply inbox

In a third terminal, subscribe to everything and watch the auto-generated reply subject:

```bash
nats sub ">"

# docker
docker run --rm -it natsio/nats-box:latest nats sub ">" -s nats://host.docker.internal:4222
```

Then run `npm run ping` again — you'll see your message on `ping` and the reply on an `_INBOX.<random>` subject. That `_INBOX` is the reply inbox the client created and is listening on.

## Experiments to try

1. **Timeout:** add `await new Promise(r => setTimeout(r, 8000))` before `msg.respond(...)` in `responder.js`, then run `npm run ping`. The 5s timeout fires and the requester errors instead of hanging.
2. **No responder:** stop the responder and run `npm run ping`. See the "no responders" failure.
3. **Broker down:** stop the Docker container and run either script. See the connection failure.

## Concepts exercised

| Concept | Where |
| --- | --- |
| Broker + subject routing | `connect()` + `subscribe('ping')` / `request('ping')` |
| Reply inbox (request-reply under the hood) | `msg.reply` / `nats sub ">"` |
| Codec (bytes on the wire) | `StringCodec().encode/decode` |
| Request timeout | `{ timeout: TIMEOUT_MS }` in `requester.js` |
| Graceful shutdown | `nc.drain()` |
