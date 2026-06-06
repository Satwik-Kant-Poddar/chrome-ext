document.addEventListener('DOMContentLoaded', () => {
  const textInput = document.getElementById('text-input');
  const qrcodeContainer = document.getElementById('qrcode');
  const copyBtn = document.getElementById('copy-btn');
  const downloadBtn = document.getElementById('download-btn');

  let qrCodeInstance = null;

  function generateQR(text) {
    qrcodeContainer.innerHTML = ''; // clear previous
    if (!text.trim()) return;

    qrCodeInstance = new QRCode(qrcodeContainer, {
      text: text,
      width: 200,
      height: 200,
      colorDark : "#000000",
      colorLight : "#ffffff",
      correctLevel : QRCode.CorrectLevel.H
    });
  }

  // 1. Get current tab URL automatically
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].url) {
      // Don't auto-fill chrome:// or similar internal URLs
      if (!tabs[0].url.startsWith('chrome://')) {
        textInput.value = tabs[0].url;
        generateQR(tabs[0].url);
      }
    }
  });

  // 2. Listen for text input changes (live editing)
  textInput.addEventListener('input', (e) => {
    generateQR(e.target.value);
  });

  // Helper function to add a white border (quiet zone) to the canvas
  function getPaddedCanvas(originalCanvas, padding = 16) {
    const paddedCanvas = document.createElement('canvas');
    paddedCanvas.width = originalCanvas.width + padding * 2;
    paddedCanvas.height = originalCanvas.height + padding * 2;
    const ctx = paddedCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, paddedCanvas.width, paddedCanvas.height);
    ctx.drawImage(originalCanvas, padding, padding);
    return paddedCanvas;
  }

  // 3. Download button logic
  downloadBtn.addEventListener('click', () => {
    let canvas = qrcodeContainer.querySelector('canvas');
    if (!canvas) return;

    canvas = getPaddedCanvas(canvas, 16);

    const imgURL = canvas.toDataURL("image/png");
    const dlLink = document.createElement('a');
    dlLink.download = 'qrcode.png';
    dlLink.href = imgURL;
    dlLink.dataset.downloadurl = ["image/png", dlLink.download, dlLink.href].join(':');
    
    document.body.appendChild(dlLink);
    dlLink.click();
    document.body.removeChild(dlLink);
  });

  // 4. Copy button logic
  copyBtn.addEventListener('click', () => {
    let canvas = qrcodeContainer.querySelector('canvas');
    if (!canvas) return;

    canvas = getPaddedCanvas(canvas, 16);

    canvas.toBlob((blob) => {
      const item = new ClipboardItem({ "image/png": blob });
      navigator.clipboard.write([item]).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = "Copied!";
        setTimeout(() => { copyBtn.innerText = originalText; }, 2000);
      }).catch(err => {
        console.error("Failed to copy: ", err);
        alert("Failed to copy image to clipboard.");
      });
    });
  });
});
