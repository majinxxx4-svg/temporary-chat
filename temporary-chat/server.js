const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

const rooms = {};

function generateRoomId() {
  return crypto.randomBytes(3).toString("hex");
}

app.get("/create", (req, res) => {
  const roomId = generateRoomId();

  rooms[roomId] = [];

  res.redirect(`/room/${roomId}`);
});

app.get("/room/:id", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

wss.on("connection", (ws, req) => {
  const roomId = req.url.split("/").pop();

  if (!rooms[roomId]) {
    rooms[roomId] = [];
  }

  rooms[roomId].push(ws);

  ws.on("message", (message) => {
    rooms[roomId].forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message.toString());
      }
    });
  });

  ws.on("close", () => {
    rooms[roomId] = rooms[roomId].filter((c) => c !== ws);

    if (rooms[roomId].length === 0) {
      delete rooms[roomId];
    }
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server działa");
});