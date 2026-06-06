document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const text = urlParams.get('text');
  
  if (text) {
    const qrcodeContainer = document.getElementById('qrcode');
    
    new QRCode(qrcodeContainer, {
      text: text,
      width: 256,
      height: 256,
      colorDark : "#000000",
      colorLight : "#ffffff",
      correctLevel : QRCode.CorrectLevel.H
    });

    document.getElementById('encoded-text').innerText = text;
  } else {
    document.getElementById('encoded-text').innerText = "No text provided.";
  }
});
