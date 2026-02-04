**`storeMessage`** flow.

---

## 📊 **Schema: Message Storage Operation**

```
┌────────────────────────┐
│   External Inputs       │
│   (clients, events)     │
│   - POST /message       │
│   - socket emit "send"  │
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   Message Controller         │
│   - storeMessage()           │
│   Steps:                     │
│   1. validateMessage()       │
│   2. ref = db.ref(messages/) │
│   3. newMessageRef.push()    │
│   4. newMessageRef.set(msg)  │
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   Firebase Realtime DB       │
│   Path:                      │
│   messages/{channelId}/{msgId}│
│   Data:                      │
│   {                          │
│     text: "...",             │
│     sender: "user123",       │
│     timestamp: 1692900000000 │
│   }                          │
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   System Effects             │
│   - Message persisted        │
│   - MessageId auto-generated │
│   - Available for delivery   │
│   - Enables status tracking  │
│   - Can trigger listeners    │
└─────────────────────────────┘
```

---

## 🔎 **Explanation**

- **External Inputs**
  Triggered when a client **sends a message** (via REST endpoint or socket event).

- **Message Controller**

  - Validates the payload (no empty text, sender exists, etc.).
  - Generates a **unique ID** under `messages/{channelId}` using `push()`.
  - Saves the message in Firebase.

- **Realtime DB Path**
  Each message lives under:

  ```
  messages/{channelId}/{messageId}
  ```

  Example:

  ```json
  {
    "text": "Hello!",
    "sender": "user123",
    "timestamp": 1692900000000
  }
  ```

- **System Effects**

  - Message becomes **persistent** and queryable.
  - ID ensures **ordering** and uniqueness.
  - Allows later tracking (delivered, read).
  - Can trigger **listeners** for real-time clients.

---

👉 So in short: **`storeMessage` is the entrypoint for writing chat data**, while your **`markMessageDelivered` / `markMessageRead`** are the lifecycle events that happen _after_ this.

---

## 📊 **Schema: Message CRUD Operation extended**

```
┌────────────────────────┐
│   External Inputs       │
│   (clients, events)     │
│   - POST /message       │
│   - GET /message        │
│   - DELETE /message     │
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   Message Controller         │
│   - storeMessage()           │
│   - readMessage()            │
│   - readAllMessages()        │
│   - deleteMessage()          │
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   Firebase Realtime DB       │
│   Paths:                     │
│   - messages/{channelId}/    │
│   - messages/{channelId}/{id}│
└──────────┬─────────────┘
           │
           ▼
┌─────────────────────────────┐
│   System Effects             │
│   - Store → persist message  │
│   - Read → retrieve data     │
│   - Delete → remove message  │
│   - Updates sync to clients  │
└─────────────────────────────┘
```

---

✅ With this, you now have a **full CRUD message API**:

- **C** → `storeMessage()`
- **R** → `readMessage()` / `readAllMessages()`
- **D** → `deleteMessage()`
