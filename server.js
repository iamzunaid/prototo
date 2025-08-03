const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const app = express();

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let clients = {};

wss.on("connection", (ws) => {
  let phoneNumber = null;

  ws.on("message", (message) => {
    const data = JSON.parse(message);

    if (data.type === "register") {
      phoneNumber = data.phone;
      clients[phoneNumber] = ws;
    }

    if (data.type === "request-location") {
      const target = clients[data.targetPhone];
      if (target) {
        target.send(JSON.stringify({ type: "ask-permission", from: data.from }));
      }
    }

    if (data.type === "permission-granted") {
      const requester = clients[data.to];
      if (requester) {
        requester.send(JSON.stringify({ type: "permission-granted" }));
      }
    }

    if (data.type === "location-update") {
      const requester = clients[data.to];
      if (requester) {
        requester.send(JSON.stringify({
          type: "location-update",
          lat: data.lat,
          lon: data.lon,
        }));
      }
    }
  });

  ws.on("close", () => {
    if (phoneNumber) delete clients[phoneNumber];
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
