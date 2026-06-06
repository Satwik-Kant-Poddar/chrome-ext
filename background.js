chrome.runtime.onInstalled.addListener(() => {
  // Create context menu for selected text
  chrome.contextMenus.create({
    id: "qr-code-selection",
    title: "Generate QR for selected text",
    contexts: ["selection"]
  });

  // Create context menu for a link
  chrome.contextMenus.create({
    id: "qr-code-link",
    title: "Generate QR for link",
    contexts: ["link"]
  });

  // Create context menu for the page itself
  chrome.contextMenus.create({
    id: "qr-code-page",
    title: "Generate QR for this page",
    contexts: ["page"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  let textToEncode = "";

  if (info.menuItemId === "qr-code-selection") {
    textToEncode = info.selectionText;
  } else if (info.menuItemId === "qr-code-link") {
    textToEncode = info.linkUrl;
  } else if (info.menuItemId === "qr-code-page") {
    textToEncode = info.pageUrl;
  }

  if (textToEncode) {
    // We cannot open a popup programmatically in Manifest V3 without user interaction.
    // Instead, we open a new tab with our qrcode.html page and pass the text via URL parameter.
    const url = chrome.runtime.getURL(`qrcode.html?text=${encodeURIComponent(textToEncode)}`);
    chrome.tabs.create({ url: url });
  }
});
