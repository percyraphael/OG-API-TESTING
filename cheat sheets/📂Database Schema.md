---

## **📂 Database Schema**

```yaml
root:
  ├── users/
  │     ├── {userId}/
  │           ├── userId
  │           ├── role[]
  │           ├── links/
  │           │     └── chatUserId
  │           ├── profile/
  │           │     ├── displayName
  │           │     ├── email
  │           │     ├── phoneNumber
  │           │     ├── avatarUrl
  │           │     ├── bio
  │           │     ├── createdAt
  │           │     ├── lastLogin
  │           │     ├── location
  │           │     └── language
  │           ├── settings/
  │           │     ├── theme
  │           │     ├── notificationsEnabled
  │           │     └── privacy/
  │           │           ├── showFollowers
  │           │           └── showPosts
  │           └── permissions/
  │                 ├── editor
  │                 ├── writer
  │                 ├── reader
  │                 ├── staff
  │                 ├── advertiser
  │                 └── affiliator
  │
  ├── stores/
  │     ├── {storeId}/
  │           ├── ownerId
  │           ├── name
  │           ├── description
  │           ├── createdAt
  │           └── followers/{userId}: true
  │
  ├── products/
  │     ├── {productId}/
  │           ├── storeId
  │           ├── name
  │           ├── description
  │           ├── price
  │           ├── currency
  │           ├── stock
  │           ├── media/{fileId}: true
  │           └── createdAt
  │
  ├── posts/
  │     ├── {postId}/
  │           ├── ownerId
  │           ├── type (image_post | video_reel …)
  │           ├── files[]
  │           ├── caption
  │           ├── tags[]
  │           ├── visibility
  │           ├── stats/
  │           │     ├── likesCount
  │           │     ├── commentsCount
  │           │     └── sharesCount
  │           ├── likes/{userId}: true
  │           ├── comments/{commentId}/
  │           │     ├── userId
  │           │     ├── text
  │           │     └── createdAt
  │           ├── shares/{shareId}/
  │           │     ├── userId
  │           │     ├── sharedAt
  │           │     └── platform
  │           └── createdAt
  │
  ├── postLikes/{postId}/{userId}: true
  ├── postComments/{postId}/{commentId}
  ├── postShares/{postId}/{userId}: timestamp
  ├── postAnalytics/{postId}/
  │     ├── views
  │     ├── clicks
  │     └── engagement
  │
  ├── files/
  │     ├── {fileId}/
  │           ├── fileId
  │           ├── ownerId
  │           ├── type (image | video | doc)
  │           ├── url
  │           ├── thumbnailUrl
  │           ├── metadata/
  │           │     ├── size
  │           │     ├── format
  │           │     ├── duration (if video)
  │           │     └── dimensions (w, h)
  │           ├── tags[]
  │           └── createdAt
  │
  ├── chatUsers/
  │     ├── {chatUserId}/
  │           ├── userId
  │           ├── name
  │           ├── email
  │           └── chat/
  │                 ├── PV_channels/{channelId}: true
  │                 ├── GP_channels/{channelId}: true
  │                 ├── lastRead/{channelId}: timestamp
  │                 └── unreadCount/{channelId}: number
  │
  ├── chatChannels/
  │     ├── {channelId}/
  │           ├── type (private | group)
  │           ├── name
  │           ├── members/{chatUserId}: true
  │           ├── admins/{chatUserId}: true
  │           ├── createdAt
  │           ├── updatedAt
  │           └── metadata/
  │                 ├── description
  │                 └── avatarUrl
  │
  ├── chatMessages/
  │     ├── {channelId}/
  │           ├── {messageId}/
  │                 ├── senderId
  │                 ├── type (text | image | file …)
  │                 ├── content
  │                 ├── createdAt
  │                 ├── editedAt
  │                 ├── deleted
  │                 └── status (sent | delivered | read)
  │
  ├── ChatMessageStatuses/{channelId}/{messageId}/{userId}/
  │     ├── deliveredAt
  │     └── readAt
  │
  ├── ChatPresence/{chatUserId}/
  │     ├── isOnline
  │     ├── lastSeen
  │     └── typingStatus/{channelId}: boolean
  │
  ├── ChatNotificationSettings/{chatUserId}/
  │     ├── global/
  │     │     ├── mute
  │     │     ├── sound
  │     │     └── pushEnabled
  │     └── channels/{channelId}/
  │           ├── mute
  │           └── sound
  │
  ├── ChatNotificationDefinitions/
  │     ├── mention
  │     ├── friend_request
  │     ├── reminder
  │     └── typing
  │
  ├── ChatNotificationLists/{chatUserId}/{notifInstanceId}/
  │     ├── type
  │     ├── senderId
  │     ├── channelId
  │     ├── messageId
  │     ├── timestamp
  │     ├── expireAt (optional)
  │     └── status (seen | unseen)
  │
  └── deviceTokens/{userId}/{deviceId}/
        ├── pushToken
        ├── platform
        └── lastUpdated
```

---

✅ This version is **presentation-ready**:

- Each **domain (users, stores, posts, chat, notifications, files)** is clearly separated.
- Keys are consistently named (`camelCase`, clear IDs).
- Permissions, analytics, and settings are explicitly visible.
- Ready for role-based access **and** scaling.
