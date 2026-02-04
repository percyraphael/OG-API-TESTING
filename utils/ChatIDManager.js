// ChatIDManager.js
import { nanoid } from "nanoid";

class ChatIDManager {
  /**
   * Generate unique IDs with prefix
   * @param {"PV"|"GP"} type
   * @param {number} size length of the random part
   * @returns {string}
   */
  static generateID(type = "PV", size = 10) {
    if (!["PV", "GP"].includes(type)) {
      throw new Error("Invalid type. Use 'PV' or 'GP'.");
    }
    return `${type}_${nanoid(size)}`;
  }

  /**
   * Extract prefix from an ID
   * @param {string} id
   * @returns {"PV"|"GP"|null}
   */
  static extractPrefix(id) {
    if (!id.includes("_")) return null;
    return id.split("_")[0];
  }

  /**
   * Generate Channel ID
   * Format:
   *   - PV_xxxx@PV_xxxxx
   *   - PV_xxxx@GP_xxxxx
   * @param {string} ownerID must be PV_...
   * @param {string} targetID can be PV_... or GP_...
   * @returns {string}
   */
  static generateChannelID(ownerID, targetID) {
    if (!ownerID.startsWith("PV_")) {
      throw new Error("Owner ID must be a private ID (PV_)");
    }
    if (!targetID.startsWith("PV_") && !targetID.startsWith("GP_")) {
      throw new Error("Target ID must be either PV_ or GP_");
    }
    return `${ownerID}@${targetID}`;
  }

  /**
   * Extract IDs from Channel ID
   * @param {string} channelID
   * @returns {{ ownerID: string, targetID: string }}
   */
  static extractIDsFromChannel(channelID) {
    const [ownerID, targetID] = channelID.split("@");
    if (!ownerID || !targetID) {
      throw new Error("Invalid channel ID format");
    }
    return { ownerID, targetID };
  }
}

export default ChatIDManager;

/*
// Generate private and group IDs
const privateID = ChatIDManager.generateID("PV");
const groupID = ChatIDManager.generateID("GP");

console.log("Private ID:", privateID); // PV_abc123xyz
console.log("Group ID:", groupID);     // GP_def456uvw

// Extract prefix
console.log(ChatIDManager.extractPrefix(privateID)); // "PV"

// Generate a channel ID
const channelID1 = ChatIDManager.generateChannelID(privateID, groupID);
const channelID2 = ChatIDManager.generateChannelID(privateID, ChatIDManager.generateID("PV"));

console.log("Channel 1:", channelID1); // PV_abc123@GP_def456
console.log("Channel 2:", channelID2); // PV_abc123@PV_qwe789

// Extract IDs from channel
console.log(ChatIDManager.extractIDsFromChannel(channelID1));
// { ownerID: "PV_abc123", targetID: "GP_def456" }

*/
