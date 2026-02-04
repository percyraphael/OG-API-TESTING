The **`messageStatusService.js`** is a **delivery & read receipt tracker** for chat messages. It’s essentially the backend logic that makes **“double ticks” (delivered/read)** possible in WhatsApp, Messenger, Slack, etc.

---

## 🔎 **What is it for?**

- To **track per-user delivery status** (`deliveredAt`, `readAt`) of a message.
- Works for both **private chats (1:1)** and **group chats**.
- Keeps record in the DB under `messageStatuses/channelId/messageId`.

---

## 🏗 **How it works (step by step)**

### 1️⃣ Message sent

- User `senderId` sends a message in a `channelId`.
- Message gets stored first (`storeMessage`).

### 2️⃣ Initialize statuses

- The function detects:

  - If **private chat** → recipient = the other user.
  - If **group chat** → recipients = all group members except sender.

- Builds an object of recipients with `deliveredAt: null`, `readAt: null`.

### 3️⃣ Save to DB

Stores statuses in Firebase:

```json
"messageStatuses": {
  "channelId_PV_abc@GP_123": {
    "msgId_1": {
      "PV_user2": { "deliveredAt": null, "readAt": null },
      "PV_user3": { "deliveredAt": null, "readAt": null }
    }
  }
}
```

### 4️⃣ Updating statuses

Later, when:

- A device **receives** a message → set `deliveredAt: timestamp`.
- A user **reads** a message → set `readAt: timestamp`.

---

## 📊 **Schema of operation**

```
[User sends message]
        |
        v
 [storeMessage(channelId, message)]
        |
        v
 [initializeMessageStatuses(channelId, messageId, senderId)]
        |
        +--> detect chat type (PV_ / GP_)
        |
        +--> fetch recipients (exclude sender)
        |
        +--> build status object: {uid: {deliveredAt, readAt}}
        |
        +--> save under messageStatuses/channelId/messageId
        |
        v
 [Clients update status when delivered/read]
        |
        v
 [Statuses synced to DB → can be shown as ✓ (delivered) or ✓✓ (read)]
```

---

## ✅ Why it’s important

- **Read receipts**: lets users see if their message was seen.
- **Delivery tracking**: ensures backend knows which clients actually received it.
- **Group reliability**: each recipient’s state is tracked independently.

---

⚡ In short: this module is **not for storing messages themselves**, but for **tracking their lifecycle (delivered / read)** across users.

---

Great question 👌 Let’s break down **what these two functions do, why they exist, and give you a clean schema of their operation** so you can document them in your **MessageStatus init**.

---

## 🔎 **Purpose**

These functions update **per-user message status** in your chat system.

- `markMessageDelivered` → client confirms **the message has been received on their device**.
- `markMessageRead` → client confirms **the message has been opened/seen by the user**.

They are crucial in **hybrid chat systems** where users may receive messages both **realtime (WS/push)** or **later (REST fetch when back online)**.

---

## Express routes + controllers and APIs :

- `POST /message/:channelId/:messageId/delivered`
- `POST /message/:channelId/:messageId/read`

## ⚙️ **How They Work**

1. **Client-side trigger**

   - When message arrives in device memory (delivered).
   - When user opens the chat window and views the message (read).

2. **API call**

   - Client calls backend via `POST /message/:channelId/:messageId/delivered` or `POST /message/:channelId/:messageId/read`.
   - Backend maps request → these functions.

3. **Database update**

   - Path:

     ```
     messageStatuses/{channelId}/{messageId}/{userId}/deliveredAt
     messageStatuses/{channelId}/{messageId}/{userId}/readAt
     ```

   - Value: `serverTimestamp` (here we used `Date.now()`).

4. **Downstream effects**

   - System can now show:

     - ✅ **Sender’s checkmarks** (one tick = sent, two ticks = delivered, colored ticks = read).
     - ✅ **Analytics** (delivery/read receipts, unread count).
     - ✅ **Push notifications** (e.g., "seen at 10:45").

---

## 🗂 **Schema for Message Status**

When message is initialized, the structure looks like this:

```jsonc
"messageStatuses": {
  "channelId_123": {
    "messageId_abc": {
      "userId_1": {
        "deliveredAt": null,
        "readAt": null
      },
      "userId_2": {
        "deliveredAt": null,
        "readAt": null
      }
    }
  }
}
```

After operations:

```jsonc
"messageStatuses": {
  "channelId_123": {
    "messageId_abc": {
      "userId_1": {
        "deliveredAt": 1691914000000,
        "readAt": null
      },
      "userId_2": {
        "deliveredAt": 1691914050000,
        "readAt": 1691914060000
      }
    }
  }
}
```

---

## 📑 **Operation Schema to Add to `init` Docs**

```js
/**
 * Message Status Lifecycle
 *
 * - "deliveredAt": timestamp when the client confirms
 *   the message was received on the device.
 *
 * - "readAt": timestamp when the client confirms
 *   the user has opened/seen the message.
 *
 * Schema:
 * messageStatuses/{channelId}/{messageId}/{userId} = {
 *    deliveredAt: number | null,
 *    readAt: number | null
 * }
 *
 * Usage:
 * - Clients call POST /message/:channelId/:messageId/delivered
 *   → handled by markMessageDelivered()
 * - Clients call POST /message/:channelId/:messageId/read
 *   → handled by markMessageRead()
 *
 * Why:
 * - Enables double-tick (delivered) and blue-tick (read) logic.
 * - Supports hybrid delivery (realtime + offline fetch).
 * - Useful for analytics, push notifications, and UX.
 */
```

---

👉 In short:

- **Delivered** = _message reached device_.
- **Read** = _user saw it_.
