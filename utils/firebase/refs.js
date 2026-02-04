// refs.js
export const Refs = {};
Refs.UserRefs = {
  root: () => `users`,
  one: (userId) => `users/${userId}`,
  profile: (userId) => `users/${userId}/profile`,
  settings: (userId) => `users/${userId}/settings`,
  followers: (userId) => `users/${userId}/followers`,
  following: (userId) => `users/${userId}/following`,
  permissions: (userId) => `users/${userId}/permissions`,
};

Refs.StoreRefs = {
  root: () => `stores`,
  one: (storeId) => `stores/${storeId}`,
  followers: (storeId) => `stores/${storeId}/followers`,
};

Refs.ProductRefs = {
  root: () => "products",
  one: (productId) => `products/${productId}`,
  media: (productId) => `products/${productId}/media`,
  variants: (productId) => `products/${productId}/variants`,
  whatsapp: (productId) => `products/${productId}/whatsapp`,
};

Refs.PostRefs = {
  root: () => `posts`,
  one: (postId) => `posts/${postId}`,
  likes: (postId) => `posts/${postId}/likes`,
  comments: (postId) => `posts/${postId}/comments`,
  commentOne: (postId, commentId) => `posts/${postId}/comments/${commentId}`,
  shares: (postId) => `posts/${postId}/shares`,
  shareOne: (postId, shareId) => `posts/${postId}/shares/${shareId}`,
  stats: (postId) => `posts/${postId}/stats`,
};

Refs.PostAggregatesRefs = {
  likes: (postId, userId) => `postLikes/${postId}/${userId}`,
  comments: (postId, commentId) => `postComments/${postId}/${commentId}`,
  shares: (postId, userId) => `postShares/${postId}/${userId}`,
  analytics: (postId) => `postAnalytics/${postId}`,
};

Refs.FileRefs = {
  root: () => `files`,
  one: (fileId) => `files/${fileId}`,
  metadata: (fileId) => `files/${fileId}/metadata`,
};
Refs.FileDataRefs = {
  root: () => "files",
  one: (fileId) => `files/${fileId}`,
};
Refs.ChatUserRefs = {
  root: () => `chatUsers`,
  one: (chatUserId) => `chatUsers/${chatUserId}`,
  channels: (chatUserId) => `chatUsers/${chatUserId}/chat`,
  lastRead: (chatUserId, channelId) =>
    `chatUsers/${chatUserId}/chat/lastRead/${channelId}`,
  unreadCount: (chatUserId, channelId) =>
    `chatUsers/${chatUserId}/chat/unreadCount/${channelId}`,
};

Refs.ChatChannelRefs = {
  root: () => `chatChannels`,
  one: (channelId) => `chatChannels/${channelId}`,
  members: (channelId) => `chatChannels/${channelId}/members`,
  admins: (channelId) => `chatChannels/${channelId}/admins`,
};

Refs.ChatMessageRefs = {
  root: () => `chatMessages`,
  channel: (channelId) => `chatMessages/${channelId}`,
  one: (channelId, messageId) => `chatMessages/${channelId}/${messageId}`,
};

Refs.ChatMessageStatusRefs = {
  root: () => `ChatMessageStatuses`,
  message: (channelId, messageId) =>
    `ChatMessageStatuses/${channelId}/${messageId}`,
  one: (channelId, messageId, userId) =>
    `ChatMessageStatuses/${channelId}/${messageId}/${userId}`,
  deliverAt: (channelId, messageId, userId) =>
    `ChatMessageStatuses/${channelId}/${messageId}/${userId}/deliveredAt`,
  readAt: (channelId, messageId, userId) =>
    `ChatMessageStatuses/${channelId}/${messageId}/${userId}/readAt`,
};

Refs.ChatPresenceRefs = {
  one: (chatUserId) => `ChatPresence/${chatUserId}`,
  typing: (chatUserId, channelId) =>
    `ChatPresence/${chatUserId}/typingStatus/${channelId}`,
};

Refs.ChatNotificationRefs = {
  settings: (chatUserId) => `ChatNotificationSettings/${chatUserId}`,
  definitions: () => `ChatNotificationDefinitions`,
  definitionType: (type) => `ChatNotificationDefinitions/${type}`,
  lists: (chatUserId) => `ChatNotificationLists/${chatUserId}`,
  one: (chatUserId, notifId) =>
    `ChatNotificationLists/${chatUserId}/${notifId}`,
  read: (chatUserId, notifId) =>
    `ChatNotificationLists/${chatUserId}/${notifId}/read`,
  expireAt: (chatUserId, notifId) =>
    `ChatNotificationLists/${chatUserId}/${notifId}/expireAt`,
};

// Refs.js
Refs.ChatChannelRefs = {
  root: () => `chatChannels`,
  one: (channelId) => `chatChannels/${channelId}`,
  members: (channelId, memberId) =>
    memberId
      ? `chatChannels/${channelId}/members/${memberId}`
      : `chatChannels/${channelId}/members`,
  userChannels: (userId) => `userChannels/${userId}`,
};

Refs.DeviceTokenRefs = {
  one: (userId, deviceId) => `deviceTokens/${userId}/${deviceId}`,
};
