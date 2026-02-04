import { Server } from "socket.io";


export class SockettyServer {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });
    this.subscriptions = {}; // { channelName: Set<socket> }
  }

  start() {
    this.io.on("connection", (socket) => {
      console.log("A client connected:", socket.id);

      // Default ACK mode is false per socket
      socket.data.ackEnabled = false;

      SERVERLOG(
        socket,
        `http://127.0.0.1:3300 >> [Socket Id, ${socket.id}]`,
        socket.data.ackEnabled
      );

      socket.on("ACK", (data) => {
        socket.data.ackEnabled = !!data;
        console.log(`ACK for ${socket.id}: ${socket.data.ackEnabled}`);
        SERVERLOG(
          socket,
          `http://127.0.0.1:3300 >> [ACK, ${socket.data.ackEnabled}]`,
          socket.data.ackEnabled
        );
      });

      socket.on("publish", ({ channel, data }) => {
        if (!channel) return;
        console.log("Publish to channel:", channel, "Data:", data);

        this.publish(channel, data, socket)
          .then((responses) => {
            if (responses) {
              console.log("Acknowledgment responses:", responses);
              SERVERLOG(
                socket,
                `http://127.0.0.1:3300 >> [ACK *, ${responses.length} received]`,
                socket.data.ackEnabled
              );
            }
          })
          .catch((err) => {
            console.error("Publish error:", err);
            SERVERLOG(
              socket,
              `http://127.0.0.1:3300 >> [Error Emit ACK, ${err}]`,
              socket.data.ackEnabled
            );
          });
      });

      socket.on("subscribe", (channel) => {
        this.subscribe(channel, socket);
      });

      socket.on("unsubscribe", (channel) => {
        this.unsubscribe(channel, socket);
      });

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
        this.cleanupSocket(socket);
        SERVERLOG(
          socket,
          `http://127.0.0.1:3300 >> [${socket.id}, disconnected]`,
          socket.data.ackEnabled
        );
      });
    });
  }

  subscribe(channel, socket) {
    const validation = validateChannel(channel);
    if (!validation.valid) {
      SERVERLOG(
        socket,
        `Invalid channel: ${validation.message}`,
        socket.data.ackEnabled
      );
      return;
    }

    if (!this.subscriptions[channel]) {
      this.subscriptions[channel] = new Set();
    }
    this.subscriptions[channel].add(socket);
    console.log("set size", this.subscriptions[channel].size);
    // console.log(`Client ${socket.id} subscribed to ${channel}`);
    SERVERLOG(
      socket,
      `http://127.0.0.1:3300 >> [${socket.id}, subscribed, ${channel}]`,
      socket.data.ackEnabled
    );
  }

  publish(channel, message, publisherSocket) {
    const delay = 1000;

    if (
      !this.subscriptions[channel] ||
      this.subscriptions[channel].size === 0
    ) {
      console.log(`No subscribers for channel ${channel}`);
      SERVERLOG(
        publisherSocket,
        `http://127.0.0.1:3300 >> [${channel}, 404 not found]`,
        publisherSocket.data.ackEnabled
      );
      return Promise.reject(`No subscribers for ${channel}`);
    }

    const promises = [];
    let i = 0;
    this.subscriptions[channel].forEach((socket) => {
      if (socket.data.ackEnabled) {
        promises.push(
          this.emitWithRetry(socket, { message, channel }, 5, delay)
        );
        console.log("i", i);
      } else {
        console.log("i", i);
        socket.emit(channel, message);
      }
      i++;
    });

    if (promises.length > 0) {
      return Promise.all(promises);
    }
    return Promise.resolve();
  }

  unsubscribe(channel, socket) {
    if (this.subscriptions[channel]) {
      this.subscriptions[channel].delete(socket);

      console.log(`Client ${socket.id} unsubscribed from ${channel}`);
      SERVERLOG(
        socket,
        `http://127.0.0.1:3300 >> [${socket.id}, unsubscribed, ${channel}]`,
        socket.data.ackEnabled
      );

      if (this.subscriptions[channel].size === 0) {
        delete this.subscriptions[channel];
        console.log(`Channel ${channel} removed`);
        SERVERLOG(
          socket,
          `http://127.0.0.1:3300 >> [${channel}, 404 Not Found]`,
          socket.data.ackEnabled
        );
      }
    }
  }

  cleanupSocket(socket) {
    for (const channel in this.subscriptions) {
      this.subscriptions[channel].delete(socket);
      if (this.subscriptions[channel].size === 0) {
        delete this.subscriptions[channel];
      }
    }
  }

  emitWithRetry(socket, sms, retries = 5, delay) {
    const { channel, message } = sms;

    return new Promise((resolve, reject) => {
      let attempts = 0;

      const tryEmit = () => {
        if (attempts >= retries) {
          reject("Failed to receive acknowledgment after multiple attempts");
          return;
        }

        socket.emit(channel, message, (response) => {
          if (response && response.status === "received") {
            resolve(response);
          } else {
            attempts++;
            console.log(`Retrying... Attempt ${attempts}`);
            SERVERLOG(
              socket,
              `Retrying... Attempt ${attempts}`,
              socket.data.ackEnabled
            );
            setTimeout(tryEmit, delay);
          }
        });
      };

      tryEmit();
    });
  }
}
 



function validateChannel(input) {
  // Define a regex pattern for disallowed characters except "/"
  const disallowedPattern = /[<>'"`&|\\;{}$()*!^#@[\]=%~\r\n\t]/;

  // Check if the input is an empty string
  if (input.trim() === "") {
    return { valid: false, message: "Input cannot be empty." };
  }

  // Check for disallowed characters
  if (disallowedPattern.test(input)) {
    return { valid: false, message: "Input contains disallowed characters." };
  }

  // If no disallowed characters are found, return valid
  return { valid: true, message: "Input is valid." };
}

var SERVERLOG = (socket, message, ack) => {
  console.log(message);
  if (!ack) {
    socket.emit("Server", message);
    return;
  }
  socket.emit("Server", message, (ackResponse) => {
    console.log("Acknowledgment received:", ackResponse);
  });
};
