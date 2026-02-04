// indexes.js
export const indexes = {
  users: {
    ".indexOn": [
      "role",
      "profile.displayName",
      "profile.language",
      "profile.location",
      "profile.createdAt",
      "profile.lastLogin",
    ],
  },
  stores: {
    ".indexOn": ["ownerId", "createdAt"],
  },
  "stores/{storeId}/followers": {
    ".indexOn": ["userId"],
  },
  products: {
    ".indexOn": ["storeId", "price", "createdAt"],
  },
  posts: {
    ".indexOn": ["ownerId", "createdAt", "visibility", "tags"],
  },
  "posts/{postId}/likes": {
    ".indexOn": ["userId"],
  },
  "posts/{postId}/comments": {
    ".indexOn": ["userId", "createdAt"],
  },
  "posts/{postId}/shares": {
    ".indexOn": ["userId", "sharedAt"],
  },
  postAnalytics: {
    ".indexOn": ["views", "clicks", "engagement"],
  },
  files: {
    ".indexOn": ["ownerId", "type", "createdAt", "tags"],
  },
  chatUsers: {
    ".indexOn": ["userId", "email"],
  },
  "chatUsers/{chatUserId}/chat/lastRead": {
    ".indexOn": ["channelId"],
  },
  "chatUsers/{chatUserId}/chat/unreadCount": {
    ".indexOn": ["channelId"],
  },
  chatChannels: {
    ".indexOn": ["type", "createdAt", "updatedAt"],
  },
  "chatChannels/{channelId}/members": {
    ".indexOn": ["chatUserId"],
  },
  chatMessages: {
    ".indexOn": ["senderId", "createdAt", "status"],
  },
  "chatMessages/{channelId}": {
    ".indexOn": ["senderId", "createdAt"],
  },
  ChatMessageStatuses: {
    ".indexOn": ["deliveredAt", "readAt"],
  },
  ChatPresence: {
    ".indexOn": ["isOnline", "lastSeen"],
  },
  ChatNotificationLists: {
    ".indexOn": ["timestamp", "status"],
  },
  deviceTokens: {
    ".indexOn": ["platform", "lastUpdated"],
  },
};
