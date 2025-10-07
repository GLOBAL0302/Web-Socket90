import express from "express";
import expressWs from "express-ws";
import cors from "cors";
import WebSocket from "ws";
import { randomUUID } from "crypto";

interface IActiveConnection {
  [id: string]: WebSocket;
}

interface IPoints {
  type: "start" | "draw" | "end" | "clear";
  offsetX: number;
  offsetY: number;
}

const app = express();
const port = 8000;
const wsInstance = expressWs(app);
app.use(cors());
const router = express.Router();

wsInstance.applyTo(router);

const activeConnection: IActiveConnection = {};

router.ws("/canvas", (ws, req) => {
  const id = randomUUID();

  activeConnection[id] = ws;

  console.log("Client connected", Object.keys(activeConnection));

  ws.on("message", (message) => {
    const drawingData = JSON.parse(message.toString()) as IPoints;
    console.log("Received drawing data:", drawingData);
    Object.keys(activeConnection).forEach((connId) => {
      if (connId !== id) {
        const conn = activeConnection[connId];
        conn.send(JSON.stringify(drawingData));
      }
    });
  });

  ws.on("close", () => {
    delete activeConnection[id];
    console.log("Client disconnected", Object.keys(activeConnection));
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    delete activeConnection[id];
  });
});

app.use(router);
app.listen(port, () => {
  console.log(`Server is running at port ${port}`);
});
