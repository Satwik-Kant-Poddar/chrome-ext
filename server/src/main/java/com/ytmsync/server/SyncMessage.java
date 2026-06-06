package com.ytmsync.server;

public class SyncMessage {
    private String type; // e.g. "play", "pause", "seek", "ad_started", "ad_ended"
    private double timestamp;
    private String roomId;
    private String senderId;

    public SyncMessage() {}

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public double getTimestamp() { return timestamp; }
    public void setTimestamp(double timestamp) { this.timestamp = timestamp; }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }

    public String getSenderId() { return senderId; }
    public void setSenderId(String senderId) { this.senderId = senderId; }
}
