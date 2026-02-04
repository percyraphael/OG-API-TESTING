## Here are sample Firebase Realtime Database or Firestore schema designs for each of the data areas you want to persist.

## 1. Channels (Groups / DMs)

```json
"channels": {
  "channelId_123": {
    "type": "group",
    "name": "Project Team",
    "members": {
      "userId_1": true,
      "userId_2": true,
      "userId_3": true
    },
    "admins": {
      "userId_1": true
    },
    "createdAt": 1691827200000,
    "updatedAt": 1691913600000,
    "metadata": {
      "description": "Team chat for project X",
      "avatarUrl": "https://example.com/group-avatar.png"
    }
  },

  "channelId_456": {
    "type": "dm",
    "members": {
      "userId_1": true,
      "userId_4": true
    },
    "createdAt": 1691820000000
  }
}
```

---

## 2. Messages

```json
{
  "messages": {
    "channelId_PV_abc@PV_xyz": {
      "msg_001": {
        "senderId": "PV_abc",
        "type": "text",
        "content": { "text": "Hello!" },
        "createdAt": 1691913601000,
        "editedAt": null,
        "deleted": false,
        "status": "sent"
      },
      "msg_002": {
        "senderId": "PV_xyz",
        "type": "image",
        "content": {
          "url": "https://cdn.example.com/img1.jpg",
          "caption": "Look at this!",
          "width": 800,
          "height": 600,
          "size": 245678,
          "mimeType": "image/jpeg"
        },
        "createdAt": 1691913700000
      }
    },

    "channelId_PV_abc@GP_123": {
      "msg_101": {
        "senderId": "PV_abc",
        "type": "media_group",
        "content": {
          "caption": "Trip photos",
          "items": [
            {
              "type": "image",
              "url": "https://cdn.example.com/photo1.jpg",
              "width": 1024,
              "height": 768
            },
            {
              "type": "video",
              "url": "https://cdn.example.com/clip.mp4",
              "duration": 30,
              "thumbnail": "https://cdn.example.com/thumb.jpg"
            }
          ]
        },
        "createdAt": 1691914000000
      }
    }
  },

  "users": {
    "PV_abc": {
      "name": "Alice",
      "lastSeen": 1691914500000,
      "status": "online" // "online" | "offline" | "away"
    },
    "PV_xyz": { ... },
    "GP_123": {
      "name": "Project Team",
      "members": ["PV_abc", "PV_xyz", "PV_789"]
    }
  }
}

```

---

## 3. Message Statuses

```json
"messageStatuses": {
  "channelId_123": {
    "messageId_1": {
      "userId_1": {
        "deliveredAt": 1691913610000,
        "readAt": 1691913700000
      },
      "userId_2": {
        "deliveredAt": 1691913620000,
        "readAt": null
      }
    }
  }
}
```

---

## 4. Presence Info

```json
"presence": {
  "userId_1": {
    "isOnline": true,
    "lastSeen": 1691914000000,
    "typingStatus": {
      "channelId_123": true,
      "channelId_456": false
    }
  },
  "userId_2": {
    "isOnline": false,
    "lastSeen": 1691913000000,
    "typingStatus": {}
  }
}
```

---

## 5. Notifications Settings

```json
"notificationSettings": {
  "userId_1": {
    "global": {
      "mute": false,
      "sound": true,
      "pushEnabled": true
    },
    "channels": {
      "channelId_123": {
        "mute": true,
        "sound": false
      }
    }
  }
}
```

## 6. Notification Definitions

```json
"notificationDefinitions": {
    "mention": {
      "category": "persistent",
      "description": "Triggered when a user is mentioned in chat",
      "schema": {
        "required": ["senderId", "channelId", "messageId"],
        "properties": {
          "senderId": "string",
          "channelId": "string",
          "messageId": "string"
        }
      },
      "template": "{sender} mentioned you in {channel}"
    },
    "friend_request": {
      "category": "persistent",
      "description": "When someone sends a friend request",
      "schema": {
        "required": ["senderId"],
        "properties": {
          "senderId": "string"
        }
      },
      "template": "{sender} sent you a friend request"
    },
    "reminder": {
      "category": "semiPersistent",
      "description": "System reminder with TTL",
      "schema": {
        "required": ["title", "expireAt"],
        "properties": {
          "title": "string",
          "expireAt": "number"
        }
      },
      "template": "{title}"
    },
    "typing": {
      "category": "ephemeral",
      "description": "User typing indicator",
      "schema": {
        "required": ["senderId", "channelId"],
        "properties": {
          "senderId": "string",
          "channelId": "string"
        }
      },
      "template": "{sender} is typing..."
    }
}

```

## 6. Notification Lists

```json
"notificationLists": {
    "userId_1": {
      "notifInstance_1": {
        "type": "mention",        // references notificationDefinitions
        "senderId": "userId_2",
        "channelId": "GP_123",
        "messageId": "msg_456",
        "timestamp": 1691913601000,
        "status": "unseen"
      },
      "notifInstance_2": {
        "type": "reminder",
        "title": "Standup in 15min",
        "timestamp": 1691913700000,
        "expireAt": 1692000100000,
        "status": "seen"
      }
    }
  }

```

## 6. Device Tokens

```json
"deviceTokens": {
  "userId_1": {
    "deviceId_abc123": {
      "pushToken": "fcm_token_xyz",
      "platform": "android",
      "lastUpdated": 1691914000000
    }
  }
}
```

---

### Notes:

- Use **timestamps** as UNIX ms (`Date.now()`) for sorting and querying.
- Keys like `channelId_123` or `messageId_1` can be generated with `push()` or UUIDs.
- Using nested objects (maps) with userIds as keys (`true` or detail objects) allows easy membership checks.
- This structure works for **Firebase Realtime DB**, for **Firestore**, these would be collections and documents with similar fields.

---
