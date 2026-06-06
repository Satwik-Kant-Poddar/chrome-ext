let stompClient = null;
let isRemoteAction = false;
let videoEl = null;
let adIsPlaying = false;
const mySenderId = Math.random().toString(36).substring(2, 10);
let serverIp = null;
let roomId = null;

// Initialize
chrome.storage.local.get(['serverIp', 'roomId'], (data) => {
  if (data.serverIp && data.roomId) {
    serverIp = data.serverIp;
    roomId = data.roomId;
    connectToServer();
  } else {
    console.log("YTM Sync: No server IP or Room ID configured.");
  }
});

function connectToServer() {
  const socket = new SockJS(`http://${serverIp}:8080/ws`);
  stompClient = Stomp.over(socket);
  stompClient.debug = null; // Disable debug logs

  stompClient.connect({}, () => {
    console.log("YTM Sync: Connected to Server.");
    stompClient.subscribe(`/topic/room/${roomId}`, onMessageReceived);
    initPlayerHooks();
  }, (err) => {
    console.error("YTM Sync: Connection error", err);
    setTimeout(connectToServer, 5000); // Reconnect
  });
}

function onMessageReceived(payload) {
  const message = JSON.parse(payload.body);
  if (message.senderId === mySenderId) return; // Ignore own messages
  if (!videoEl) return;

  isRemoteAction = true;

  try {
    if (message.type === 'play') {
      videoEl.play();
    } else if (message.type === 'pause') {
      videoEl.pause();
    } else if (message.type === 'seek') {
      if (Math.abs(videoEl.currentTime - message.timestamp) > 1) {
        videoEl.currentTime = message.timestamp;
      }
    } else if (message.type === 'ad_started') {
      console.log("YTM Sync: Remote user started an ad. Pausing...");
      videoEl.pause();
      // Optional: show a banner "Waiting for friend's ad to finish"
    } else if (message.type === 'ad_ended') {
      console.log("YTM Sync: Remote user ad ended. Resuming...");
      videoEl.currentTime = message.timestamp;
      videoEl.play();
    }
  } catch (e) {
    console.error("YTM Sync: Error applying remote action", e);
  }

  // Reset flag after a short delay
  setTimeout(() => { isRemoteAction = false; }, 200);
}

function sendSyncMessage(type) {
  if (!stompClient || !stompClient.connected || isRemoteAction || !videoEl) return;

  const msg = {
    type: type,
    timestamp: videoEl.currentTime,
    roomId: roomId,
    senderId: mySenderId
  };
  stompClient.send("/app/sync", {}, JSON.stringify(msg));
}

function initPlayerHooks() {
  // Find the video element in YouTube Music
  const findVideo = setInterval(() => {
    videoEl = document.querySelector('video');
    if (videoEl) {
      clearInterval(findVideo);
      console.log("YTM Sync: Found video element. Hooks attached.");
      
      videoEl.addEventListener('play', () => {
        if (!adIsPlaying) sendSyncMessage('play');
      });
      videoEl.addEventListener('pause', () => {
        if (!adIsPlaying) sendSyncMessage('pause');
      });
      videoEl.addEventListener('seeked', () => {
        if (!adIsPlaying) sendSyncMessage('seek');
      });

      // Ad Detection Loop
      setInterval(checkAdState, 1000);
    }
  }, 1000);
}

function checkAdState() {
  const player = document.getElementById('movie_player') || document.querySelector('ytmusic-player');
  if (!player) return;

  const isAdNow = player.classList.contains('ad-showing') || document.querySelector('.ytp-ad-module');
  
  if (isAdNow && !adIsPlaying) {
    adIsPlaying = true;
    console.log("YTM Sync: Ad started");
    sendSyncMessage('ad_started');
  } else if (!isAdNow && adIsPlaying) {
    adIsPlaying = false;
    console.log("YTM Sync: Ad ended");
    sendSyncMessage('ad_ended');
  }
}
