import { io } from "socket.io-client";

let socket = null;

import { getBackendOrigin } from "../utils/apiUrl";

const SOCKET_URL = getBackendOrigin();

/**
 * Connects customer browser to Socket.io and joins the table room.
 * @param {string} tableId - The MongoDB _id or identifier of the verified table.
 * @param {object} callbacks - { onSessionUpdated, onSessionCompleted, onTableShifted, onFavoritesUpdated, onWaiterAcknowledged }
 */
export function connectTableSocket(tableId, callbacks = {}) {
  if (socket && socket.connected) {
    if (tableId) {
      socket.emit("join_table", { tableId });
    }
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ["websocket", "polling"],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => {
    if (tableId) {
      socket.emit("join_table", { tableId });
    }
  });

  if (callbacks.onSessionUpdated) {
    socket.on("session:updated", callbacks.onSessionUpdated);
  }

  if (callbacks.onTableShifted) {
    socket.on("table:shifted", callbacks.onTableShifted);
  }

  if (callbacks.onFavoritesUpdated) {
    socket.on("session:favorites_updated", callbacks.onFavoritesUpdated);
  }

  if (callbacks.onSessionCompleted) {
    socket.on("session:completed", callbacks.onSessionCompleted);
  }

  if (callbacks.onWaiterAcknowledged) {
    socket.on("waiter:acknowledged", callbacks.onWaiterAcknowledged);
  }

  return socket;
}

/**
 * Leaves the table room and disconnects socket.
 */
export function disconnectTableSocket(tableId) {
  if (socket) {
    if (tableId) {
      socket.emit("leave_table", tableId);
    }
    socket.disconnect();
    socket = null;
  }
}

/**
 * Returns active customer table socket.
 */
export function getTableSocket() {
  return socket;
}
