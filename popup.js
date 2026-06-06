document.addEventListener('DOMContentLoaded', () => {
  const ipInput = document.getElementById('server-ip');
  const roomInput = document.getElementById('room-id');
  const saveBtn = document.getElementById('save-btn');
  const statusDiv = document.getElementById('status');

  // Load saved settings
  chrome.storage.local.get(['serverIp', 'roomId'], (data) => {
    if (data.serverIp) ipInput.value = data.serverIp;
    if (data.roomId) roomInput.value = data.roomId;
  });

  saveBtn.addEventListener('click', () => {
    const serverIp = ipInput.value.trim();
    const roomId = roomInput.value.trim();

    if (serverIp && roomId) {
      chrome.storage.local.set({ serverIp, roomId }, () => {
        statusDiv.innerText = "Settings saved. Reload YTM page!";
        statusDiv.style.color = "#4CAF50";
      });
    } else {
      statusDiv.innerText = "Please fill both fields.";
      statusDiv.style.color = "#ff5555";
    }
  });
});
