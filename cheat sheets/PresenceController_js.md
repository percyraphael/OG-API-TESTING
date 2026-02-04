**`PresenceManager` class**

At a high level, this class is a **service layer** that:

- standardizes **presence channel naming** (`Presence:PV_xxxx`)
- validates & persists **ephemeral presence data** (`isOnline`, `lastSeen`, `typingStatus`) into Firebase
- allows consuming systems (backend, REST APIs, clients) to **fetch presence** via Firebase or REST (axios)
- provides helpers for **typing indicators** and presence updates
- enforces a **schema** to keep presence consistent and professional

---

## 📊 Schema of Operation

Here’s a conceptual flow diagram of how `PresenceManager` operates:

```
 ┌────────────────────────┐
 │   External Inputs       │
 │   (clients, events)     │
 └──────────┬─────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │  Presence Channel Handling   │
 │  - isPresenceChannel()       │
 │  - formatChannel()           │
 │  - extractTarget()           │
 └──────────┬──────────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │   Schema Validation Layer    │
 │   - validatePresence()       │
 │   Ensures payload matches:   │
 │   { isOnline, lastSeen?,     │
 │     typingStatus? }          │
 └──────────┬──────────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │   Persistence / DB Layer     │
 │   - savePresence()           │
 │   - pushPresence()           │
 │   Writes → Firebase:         │
 │   presence/{userId} = {...}  │
 └──────────┬──────────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │   Event Receiver Layer       │
 │   - receivePresence()        │
 │   Saves presence → callback  │
 │   (e.g., REST update)        │
 └──────────┬──────────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │   Typing Status Helpers      │
 │   - setTyping()              │
 │   - pruneStaleTyping()       │
 │   Updates nested presence    │
 │   presence/{userId}/typing   │
 └──────────┬──────────────────┘
            │
            ▼
 ┌─────────────────────────────┐
 │   Fetch Layer (DB + REST)    │
 │   - getPresenceFromDB()      │
 │   - getIsOnlineFromDB()      │
 │   - fetchPresence() (axios)  │
 │   - fetchIsOnline(), etc.    │
 └─────────────────────────────┘
```

---

## 📌 Example Workflow

1. **User comes online**

   - Client sends `{ isOnline: true }` → `Presence:PV_1234`
   - `PresenceManager.receivePresence("Presence:PV_1234", payload, cb)`
   - ✅ Validates schema → saves to `presence/PV_1234`
   - Calls `cb(userId, payload)` so backend can react (e.g., fire REST hook)

2. **User starts typing**

   - Call `setTyping("PV_1234", "GP_5678", true)`
   - Updates `presence/PV_1234/typingStatus/GP_5678 = true`

3. **Another client fetches presence**

   - Calls `fetchIsOnline("PV_1234")`
   - `PresenceManager` → Axios GET `/presence/PV_1234/isOnline`
   - Returns `{ isOnline: true }`

4. **User goes offline**

   - Client sends `{ isOnline: false }`
   - Manager auto-adds `lastSeen = now` before saving.

---

## 📂 Firebase Data Shape

The manager enforces this structure in Realtime DB:

```json
"presence": {
  "PV_1234": {
    "isOnline": true,
    "lastSeen": 1691914000000,
    "typingStatus": {
      "GP_5678": true,
      "GP_9876": false
    }
  },
  "PV_5678": {
    "isOnline": false,
    "lastSeen": 1691913000000
  }
}
```

---

✅ So basically: **`PresenceManager` is your orchestrator for ephemeral presence**.
It guarantees consistency, abstracts channel naming, validates schemas, and provides both **DB getters** (for direct server-side use) and **HTTP fetchers** (for clients/backends).

---
