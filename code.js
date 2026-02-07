/**
 * QR PRO GENERATOR - FIX FINAL
 */

const textInput = document.getElementById("text-input");
const colorDark = document.getElementById("color-dark");
const colorLight = document.getElementById("color-light");
const sizeSlider = document.getElementById("size-slider");
const sizeValueLabel = document.getElementById("size-value");
const downloadFormat = document.getElementById("download-format");
const logoInput = document.getElementById("logo-input");
const qrDiv = document.getElementById("qrcode");
const downloadBtn = document.getElementById("download-btn");
const qrLoader = document.getElementById("qr-loader");
const tabButtons = document.querySelectorAll("#qrTypes .nav-link");

let userLogo = null;
let generateTimeout;

// 1. NDRYSHIMI I TIPEVE
tabButtons.forEach(button => {
    button.addEventListener("click", () => {
        tabButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        generateQR();
    });
});

// 2. NGARKIMI I LOGOS
logoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => { 
                userLogo = img; 
                generateQR(); 
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// 3. FUNKSIONI KRYESOR (ME FIX PËR DIMENSIONET)
function generateQR() {
    const downloadSize = sizeSlider ? parseInt(sizeSlider.value) : 500;
    if (sizeValueLabel) sizeValueLabel.innerText = downloadSize + "px";

    if(qrLoader) qrLoader.classList.remove("d-none");

    clearTimeout(generateTimeout);

    generateTimeout = setTimeout(() => {
        const value = textInput.value.trim();
        
        if (!value) {
            qrDiv.innerHTML = `<div class="text-muted small"><i class="fas fa-qrcode d-block mb-3" style="font-size: 3rem; opacity: 0.2;"></i>Duke pritur...</div>`;
            downloadBtn.style.display = "none";
            if(qrLoader) qrLoader.classList.add("d-none");
            return;
        }

        qrDiv.innerHTML = ""; // Pastrojmë gjithçka

        // FIX: Krijojmë një element të ri brenda që do mbajë QR-në
        const qrInner = document.createElement("div");
        qrDiv.appendChild(qrInner);

        try {
            const qr = new QRCode(qrInner, {
                text: value,
                width: 800, // Rezolucion i lartë i brendshëm
                height: 800,
                colorDark: colorDark.value,
                colorLight: colorLight.value,
                correctLevel: QRCode.CorrectLevel.H
            });

            const checkCanvas = setInterval(() => {
                const canvas = qrInner.querySelector("canvas");
                const img = qrInner.querySelector("img");

                // FIX: Fshijmë imazhin që krijon libraria automatikisht sepse ai prish dizajnin
                if (img) img.style.display = "none";

                if (canvas) {
                    clearInterval(checkCanvas);
                    
                    if (userLogo) {
                        const ctx = canvas.getContext("2d");
                        const lSize = 800 * 0.22;
                        const pos = (800 - lSize) / 2;
                        ctx.fillStyle = colorLight.value;
                        ctx.fillRect(pos - 10, pos - 10, lSize + 20, lSize + 20);
                        ctx.drawImage(userLogo, pos, pos, lSize, lSize);
                    }
                    
                    // Stilojmë vetëm Canvas-in që të përshtatet me kutinë e Preview
                    canvas.style.width = "100%";
                    canvas.style.height = "100%";
                    canvas.style.maxWidth = "250px";
                    canvas.style.maxHeight = "250px";
                    canvas.style.objectFit = "contain";
                    canvas.style.display = "block";
                    canvas.style.margin = "0 auto";

                    if(qrLoader) qrLoader.classList.add("d-none");
                    downloadBtn.style.display = "block";
                }
            }, 50);

        } catch (error) {
            if(qrLoader) qrLoader.classList.add("d-none");
        }
    }, 400);
}

// 4. SHKARKIMI
function downloadQR() {
    const previewCanvas = qrDiv.querySelector("canvas");
    if (!previewCanvas) return;

    const finalSize = parseInt(sizeSlider.value);
    const format = downloadFormat.value;
    
    const offScreenCanvas = document.createElement("canvas");
    offScreenCanvas.width = finalSize;
    offScreenCanvas.height = finalSize;
    const ctx = offScreenCanvas.getContext("2d");

    if (format === "image/jpeg") {
        ctx.fillStyle = colorLight.value;
        ctx.fillRect(0, 0, finalSize, finalSize);
    }

    ctx.drawImage(previewCanvas, 0, 0, finalSize, finalSize);

    const ext = format === "image/jpeg" ? "jpg" : "png";
    const link = document.createElement("a");
    link.download = `QR-PRO-${finalSize}px.${ext}`;
    link.href = offScreenCanvas.toDataURL(format, 1.0);
    link.click();
}

[textInput, colorDark, colorLight, sizeSlider].forEach(el => {
    if (el) el.addEventListener("input", generateQR);
});

if (downloadBtn) downloadBtn.addEventListener("click", downloadQR);
// Regjistrimi i PWA (Service Worker)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      console.log('QR Pro u regjistrua me sukses!');
    }).catch(err => {
      console.log('Gabim në regjistrim:', err);
    });
  });
}