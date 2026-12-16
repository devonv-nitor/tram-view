import assert from "node:assert/strict";
import test from "node:test";
import { subscribeMqtt } from "../src/lib/mqtt.ts";

function connect(t, filters) {
  const sockets = [];
  const errors = [];
  const original = globalThis.WebSocket;
  globalThis.WebSocket = class {
    static OPEN = 1;
    readyState = 1;
    sent = [];

    constructor() {
      sockets.push(this);
    }

    send(packet) {
      this.sent.push(packet);
    }

    close() {
      this.readyState = 3;
    }

    receive(bytes) {
      this.onmessage({ data: Uint8Array.from(bytes).buffer });
    }
  };
  const subscription = subscribeMqtt("wss://example.test", filters, {
    onError: (error) => errors.push(error),
    onMessage: () => {},
    onConnectionChange: () => {},
  });
  t.after(() => {
    subscription.close();
    globalThis.WebSocket = original;
  });
  assert.equal(sockets.length, 1);
  const [socket] = sockets;
  socket.receive([0x20, 2, 0, 0]);
  return { socket, errors };
}

function requestedFilters(socket) {
  const [packet] = socket.sent;
  assert.equal(packet[0], 0x82);
  let offset = 1;
  while (packet[offset++] & 0x80) {
    // Skip the variable-length size.
  }
  offset += 2;
  const filters = [];
  while (offset < packet.length) {
    const length = (packet[offset] << 8) | packet[offset + 1];
    offset += 2;
    filters.push(
      new TextDecoder().decode(packet.slice(offset, offset + length)),
    );
    offset += length;
    assert.equal(packet[offset++], 0);
  }
  return filters;
}

test("a single position filter still subscribes at QoS 0", (t) => {
  const topic = "/hfp/v2/journey/ongoing/vp/tram/#";
  const { socket, errors } = connect(t, topic);
  assert.deepEqual(requestedFilters(socket), [topic]);
  socket.receive([0x90, 3, 0, 1, 0]);
  assert.deepEqual(errors, []);
});

test("multiple event filters travel together and a partial refusal closes the socket", (t) => {
  const filters = ["ars", "doo", "doc", "pde"].map(
    (event) => `/hfp/v2/journey/ongoing/${event}/tram/#`,
  );
  const { socket, errors } = connect(t, filters);
  assert.deepEqual(requestedFilters(socket), filters);
  socket.receive([0x90, 6, 0, 1, 0, 0, 0x80, 0]);
  assert.match(errors[0]?.message, /refused subscription/);
  assert.equal(socket.readyState, 3);
});
