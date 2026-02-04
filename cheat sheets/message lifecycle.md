the **message lifecycle schema** for **hybrid (online + offline) chat system**.

---

# 📌 Message Lifecycle in Hybrid Chat

A message goes through **distinct states**:
`sent → stored → delivered → read`

---

## 1. **Sending**

- **Client (sender)** fires `POST /message/:channelId` with message body.
- **Server**:

  - Stores the message under `messages/{channelId}/{messageId}`.
  - Calls `initializeMessageStatuses(channelId, messageId, senderId)` → creates recipient status objects (`deliveredAt: null`, `readAt: null`).
  - Optionally emits real-time push/WS event to online recipients.

---

## 2. **Storage**

- Message is safely persisted in DB.
- Status node initialized at:

  ```
  messageStatuses/{channelId}/{messageId}/{recipientId}
    { deliveredAt: null, readAt: null }
  ```

---

## 3. **Delivery**

- **Realtime case (recipient online):**

  - Recipient’s client gets the message via WS/push.
  - As soon as it’s **displayed or acknowledged locally**, client fires:

    ```
    POST /message/:channelId/:messageId/delivered
    ```

  - Controller sets `deliveredAt = serverTimestamp`.

- **Offline case (recipient reconnects later):**

  - Recipient fetches missed messages via REST/pull.
  - When those messages are rendered in UI, client fires the same POST endpoint.
  - Server updates `deliveredAt`.

✅ Guarantees:

- Delivery timestamp reflects **when the client actually received the message**, not just when it was sent.
- Works for both live and delayed delivery.

---

## 4. **Read**

- When a message becomes **visible to the user** (chat window is open, scrolled into view):

  - Client fires:

    ```
    POST /message/:channelId/:messageId/read
    ```

  - Controller sets `readAt = serverTimestamp`.

- For bulk marking (e.g., user opens entire thread), client can batch `messageIds` in one POST.

---

## 5. **Group Chat Handling**

- For group channels:

  - Each recipient independently triggers `delivered` and `read`.
  - Server updates **only that user’s status** in the messageStatuses node.
  - Example:

    ```
    messageStatuses/GP_123@channelId/msg_456
      {
        userA: { deliveredAt: 16912345, readAt: null },
        userB: { deliveredAt: null, readAt: null },
        userC: { deliveredAt: 16912500, readAt: 16912600 }
      }
    ```

- Sender excluded from statuses.

---

# 🔗 Flow Diagram

```
Sender
   |
   | POST /message/:channelId
   v
Server ----------------------+
   |                        |
   | store message          | initialize statuses
   v                        v
Database                messageStatuses
   |
   +--> If recipient online → push/WS → Client fires POST /delivered
   |
   +--> If recipient offline → fetch later → Client fires POST /delivered
   |
   +--> When user views → Client fires POST /read
```

---

# 🚀 Why This Matters

- ✅ **Consistency**: works with both realtime WS and offline REST fetch.
- ✅ **Accuracy**: delivered/read reflect _actual client experience_.
- ✅ **Scalable**: group chats track each recipient independently.
- ✅ **Extensible**: can later add statuses like `failed`, `recalled`, `reacted`.

---
