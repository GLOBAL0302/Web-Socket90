import express from "express";
import expressWs from "express-ws";
import cors from "cors";
import WebSocket from "ws";
import { randomUUID } from "crypto";

export interface IActiveConnection {
  [id: string]: WebSocket;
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

  console.log(
    "Client connecterd",
    Object.keys(activeConnection)
  );

  ws.on("message", (message) => {
    console.log(message);
  });

  ws.on("close", () => {
    delete activeConnection[id];
    console.log(
      "CLient is disconected",
      Object.keys(activeConnection)
    );
  });
});

app.use(router);
app.listen(port, () => {
  console.log(`Server is running at port ${port}`);
});
