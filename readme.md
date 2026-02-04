## ** DATA STRUCTURE POLICY **

**high-level conceptual structure**,

---

### **1️⃣ Users node**

- ✅ `userid` as the root identifier is fine.
- Keep **core user info** here (profile, auth data).
  /users/{userId} -> {
  displayName,
  email,
  avatarUrl,
  bio,
  role, // "retailer" | "customer"
  followersCount,
  followingCount,
  createdAt
  }

---

### **2️⃣ Shops / Store data**

- You have `Stores`, `Products`, `Orders`, `Payments`, `Inventory`, `Notifications`, `Analytics` all under `Userid`.
- ⚠️ **Potential issue:** nesting everything under `Userid` can become huge if the user owns many products or orders.
- **Better approach:** make each of these a separate top-level collection with `ownerId` or `userId` field:

```
Stores/{storeId} -> { ownerId, name, ... }
Products/{productId} -> { storeId, ownerId, name, price, ... }
Orders/{orderId} -> { storeId, buyerId, items[], status, ... }
Payments/{paymentId} -> { orderId, amount, status, ... }
Inventory/{productId} -> { stockLevel, updatedAt }
Notifications/{userId}/{notifId} -> { type, payload, createdAt, read }
Analytics/{userId}/{metricId} -> { type, value, timestamp }
```

- This keeps **collections flat**, easier to query and scale.

---

### **3️⃣ Chats**

- Same principle: don’t nest everything under `Userid`, but **keep messages and channels separate**:

```
Channels/{channelId} -> { type: "PV"|"GP", members: [], createdAt }
Messages/{channelId}/{messageId} -> { senderId, content, attachments, createdAt }
MessageStatuses/{channelId}/{messageId}/{userId} -> { deliveredAt, readAt }
Presence/{userId} -> { isOnline, lastSeen, typingStatus }
NotificationSettings/{userId} -> { global, channels }
NotificationDefinitions/{userId} -> { type, schema, template }
NotificationLists/{userId}/{notifId} -> { type, payload, createdAt, expireAt, read }
DeviceTokens/{userId}/{deviceId} -> { token, platform, createdAt }
```

- Flat structure ensures **queries are fast**, e.g., fetch all messages for a channel or fetch all notifications for a user.

---

### **4️⃣ Settings**

- Can remain a small, user-scoped or global collection:

```
Settings/{userId} -> { theme, preferences, privacy }
```

---

### **✅ Summary**

- Your approach **works conceptually**, but flattening collections and referencing `userId` or `channelId` instead of deep nesting improves:

  - Query performance
  - Scalability (Firebase/NoSQL thrives on shallow structures)
  - Maintainability

- Think in terms of **collections + references** rather than deeply nested nodes per user.

---

**professional, Firebase-compatible schema**
based on the separation of store data and chat system. I represent it in a tree-style layout for clarity:

```
/users
  {userId} -> { profile info, email, name, createdAt }

/stores
  {storeId} -> { ownerId, name, description, createdAt }

/products
  {productId} -> { storeId, ownerId, name, price, images[], createdAt }

/orders
  {orderId} -> { storeId, buyerId, items[], totalAmount, status, createdAt }

/payments
  {paymentId} -> { orderId, amount, status, method, createdAt }

/inventory
  {productId} -> { stockLevel, updatedAt }

/notifications
  {userId}/{notifId} -> { type, payload, createdAt, expireAt, read }

/analytics
  {userId}/{metricId} -> { type, value, timestamp }

/channels
  {channelId} -> { type: "PV"|"GP", members[], createdAt }

/messages
  {channelId}/{messageId} -> { senderId, content, attachments[], createdAt, deleted }

/messageStatuses
  {channelId}/{messageId}/{userId} -> { deliveredAt, readAt }

/presence
  {userId} -> { isOnline, lastSeen, typingStatus: { channelId: boolean } }

/notificationSettings
  {userId} -> { global, channels }

/notificationDefinitions
  {userId} -> { type, schema, template }

/notificationLists
  {userId}/{notifId} -> { type, payload, createdAt, expireAt, read }

/deviceTokens
  {userId}/{deviceId} -> { token, platform, createdAt }

/settings
  {userId} -> { theme, preferences, privacy }
```

---

### **Key Notes**

1. **Flat structure**: Collections like `products`, `orders`, `messages` are **top-level**, referencing `userId`, `storeId`, or `channelId`.
2. **Chat is fully decoupled** from store data but can reference `userId` or `channelId`.
3. **Notifications, presence, typing status, and messageStatuses** are **user-centric**, allowing efficient queries.
4. **Scalable**: Adding millions of messages or products won’t affect unrelated collections.
5. **Firebase-friendly**: Shallow paths, avoids deep nesting, perfect for Realtime DB or Firestore.

---

````
Here’s a **sequence diagram** showing a professional chat message flow in a Firebase-based system, including message storage, statuses, notifications, and presence:

```
User A                     Server API                     Firebase DB                     User B
 |                             |                               |                             |
 |--- Sends message ---------->|                               |                             |
 |                             |--- validateMessage() -------->|                             |
 |                             |                               |                             |
 |                             |--- storeMessage(channelId) -->| /messages/{channelId}/{msgId} = {...}
 |                             |                               |                             |
 |                             |--- initializeMessageStatuses()-->| /messageStatuses/{channelId}/{msgId}/{userId} = {deliveredAt: null, readAt: null}
 |                             |                               |                             |
 |                             |--- pushPresenceUpdate(userId) -->| /presence/{userId} = {isOnline: true, typingStatus: {...}}
 |                             |                               |                             |
 |                             |--- pushNotification(channelId, type, payload) -->| /notificationLists/{userId}/{notifId} = {type, payload, read:false, createdAt, expireAt}
 |                             |                               |                             |
 |                             |<-- message & status ack ------|                             |
 |<-- real-time update --------|                               |                             |
 |                             |                               |                             |
User B listens on channel      |                               |                             |
 |--- Firebase listener -------|                               |                             |
 |<-- receives new message ----|                               |                             |
 |--- marks delivered -------->|                               |                             |
 |                             |--- markMessageDelivered(channelId, messageId, userId) -->| /messageStatuses/{channelId}/{msgId}/{userId}/deliveredAt = timestamp
 |--- marks read ------------->|                               |                             |
 |                             |--- markMessageRead(channelId, messageId, userId) -->| /messageStatuses/{channelId}/{msgId}/{userId}/readAt = timestamp
````

### **Explanation / What it is for**

1. **User A sends a message** → The server validates and persists it.
2. **Message is stored in Firebase** → Under `/messages/{channelId}/{messageId}`.
3. **Statuses initialized** → `/messageStatuses` tracks which users received/read it.
4. **Presence updates** → Server updates `/presence/{userId}` (online, typing, etc.).
5. **Notifications pushed** → `NotificationManager` validates and stores notifications in `/notificationLists/{userId}`.
6. **User B receives message** → Real-time listener gets the message, marks delivered/read.
7. **Statuses updated** → Server records delivered/read timestamps in Firebase.
8. **System remains consistent** → Any new user joining the chat will get current messages, presence, and notifications.

---
