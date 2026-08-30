if (window.lucide) lucide.createIcons();

// Toast Notification
function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        document.getElementById('themeIcon').setAttribute('data-lucide', isLight ? 'sun' : 'moon');
        lucide.createIcons();
        showToast(isLight ? "Yorug' rejim" : "Tungi rejim");
    });
}

// Sound Toggle (Ovozni yoqish/o'chirish)
let isSoundEnabled = true;
const soundToggle = document.getElementById('soundToggle');

// Web Audio API yordamida audio faylsiz "click" ovozini hosil qilish
function playClickSound() {
    if (!isSoundEnabled) return;
    
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime); // Ovoz chastotasi
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.error("Audio API xatoligi:", e);
    }
}

if (soundToggle) {
    soundToggle.addEventListener('click', () => {
        isSoundEnabled = !isSoundEnabled;
        
        // Ikonkani o'zgartirish (volume-2 <-> volume-x)
        const soundIcon = document.getElementById('soundIcon');
        if (soundIcon) {
            soundIcon.setAttribute('data-lucide', isSoundEnabled ? 'volume-2' : 'volume-x');
            lucide.createIcons();
        }

        if (isSoundEnabled) {
            playClickSound();
            showToast("Ovozlar yoqildi");
        } else {
            showToast("Ovozlar o'chirildi");
        }
    });
}

// Boshqa tugmalar bosilganda ham shu ovoz chiqishi uchun handler
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.id !== 'soundToggle') playClickSound();
    });
});



// Download Logic (APK va IPA uchun universal funksiya)
let downloadCount = 1241;

function handleDownload(btnId, progressId, fileName, fileExt) {
    const btn = document.getElementById(btnId);
    const progress = document.getElementById(progressId);
    if (!btn || !progress) return;

    const spanText = btn.querySelector('span');
    const originalText = spanText ? spanText.innerText : "";

    let pValue = 0;
    if (spanText) spanText.innerText = "Yuklanmoqda...";

    const interval = setInterval(() => {
        pValue += 10;
        progress.style.width = pValue + "%";

        if (pValue >= 100) {
            clearInterval(interval);
            if (spanText) spanText.innerText = "Tayyor!";
            showToast(`${fileExt} yuklab olish boshlandi!`);

            downloadCount++;
            const counterElem = document.getElementById('downloadCounter');
            if (counterElem) counterElem.innerText = downloadCount + "+";

            const a = document.createElement('a');
            a.href = fileName;
            a.download = fileName;
            a.click();

            setTimeout(() => {
                progress.style.width = "0%";
                if (spanText) spanText.innerText = originalText;
            }, 2000);
        }
    }, 120);
}

// Tugmalarga bosish hodisalarini biriktirish
document.getElementById('downloadBtnApk')?.addEventListener('click', () => {
    handleDownload('downloadBtnApk', 'dlProgressApk', 'ahmadbek_majmuasi.apk', 'APK');
});

document.getElementById('downloadBtnIpa')?.addEventListener('click', () => {
    handleDownload('downloadBtnIpa', 'dlProgressIpa', 'ahmadbek_majmuasi.ipa', 'IPA');
});

// Elastic SVG Rope Fix
function updateRope() {
    const card = document.getElementById("mainCard");
    const path = document.getElementById("ropePath");
    if (!card || !path) return;

    const anchorX = window.innerWidth / 2;
    const anchorY = 0;

    const bounds = card.getBoundingClientRect();
    const targetX = bounds.left + bounds.width / 2;
    const targetY = bounds.top;

    const controlX = (anchorX + targetX) / 2;
    const controlY = (anchorY + targetY) / 2 + (targetY * 0.15);

    path.setAttribute("d", `M ${anchorX} ${anchorY} Q ${controlX} ${controlY} ${targetX} ${targetY}`);
}

// GSAP Draggable
function initDraggable() {
    if (typeof gsap !== 'undefined' && typeof Draggable !== 'undefined') {
        gsap.registerPlugin(Draggable);

        Draggable.create("#mainCard", {
            type: "x,y",
            edgeResistance: 0.5,
            bounds: window,
            onDrag: updateRope,
            onRelease: function () {
                gsap.to(this.target, {
                    x: 0, y: 0, scale: 1, rotation: 0,
                    duration: 1.8,
                    ease: "elastic.out(1, 0.3)",
                    onUpdate: updateRope
                });
            }
        });
    }
}

// Modals Setup
const modals = {
    qr: document.getElementById('qrModal'),
    feedback: document.getElementById('feedbackModal'),
    changelog: document.getElementById('changelogModal')
};

function openModal(modal) {
    if (!modal) return;
    modal.classList.add('active');
    document.body.classList.add('modal-open');
}

function closeModal() {
    Object.values(modals).forEach(m => m && m.classList.remove('active'));
    document.body.classList.remove('modal-open');
}

document.getElementById('openQrBtn')?.addEventListener('click', () => openModal(modals.qr));
document.getElementById('openFeedbackBtn')?.addEventListener('click', () => openModal(modals.feedback));
document.getElementById('openChangelogBtn')?.addEventListener('click', () => openModal(modals.changelog));

document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', closeModal);
});

window.addEventListener('click', (e) => {
    Object.values(modals).forEach(modal => {
        if (e.target === modal) closeModal();
    });
});

document.getElementById('sendFeedbackBtn')?.addEventListener('click', () => {
    const textElem = document.getElementById('feedbackText');
    const text = textElem ? textElem.value : "";
    if (!text) return showToast("Iltimos, xabar yozing!");
    showToast("Xabaringiz yuborildi!");
    if (textElem) textElem.value = "";
    closeModal();
});

// Init
window.addEventListener('load', () => {
    updateRope();
    initDraggable();
});
window.addEventListener('resize', updateRope);

// Real-time WebSocket Onlayn Hisoblagich
function initOnlineCounter() {
    const onlineCountElem = document.getElementById('onlineCount');
    if (!onlineCountElem) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProtocol}//localhost:8000/ws`;

    let socket;

    function connect() {
        socket = new WebSocket(wsUrl);

        socket.onmessage = function(event) {
            try {
                const data = JSON.parse(event.data);
                if (data && data.onlineCount !== undefined) {
                    onlineCountElem.innerText = data.onlineCount;
                }
            } catch (e) {
                console.error("Xatolik:", e);
            }
        };

        socket.onclose = function() {
            setTimeout(connect, 2000);
        };
    }

    connect();
}

window.addEventListener('load', initOnlineCounter);

// Alt + Shift + A hodisasi (Statusni ko'rsatish/yashirish)
window.addEventListener('keydown', (event) => {
    if (event.altKey && event.shiftKey && (event.code === 'KeyA')) {
        event.preventDefault();

        const statusElem = document.getElementById('liveStatusText');
        if (statusElem) {
            const currentDisplay = window.getComputedStyle(statusElem).display;

            if (currentDisplay === 'none') {
                statusElem.style.display = 'block';
                if (typeof showToast === 'function') showToast("Onlayn status ko'rsatildi");
            } else {
                statusElem.style.display = 'none';
                if (typeof showToast === 'function') showToast("Onlayn status yashirildi");
            }
        }
    }
});

// Oflayn rejim (Service Worker va Internet indikatori)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log("Oflayn rejim faollashdi"))
            .catch((err) => console.log("SW xatosi:", err));
    });
}

window.addEventListener('offline', () => {
    if (typeof showToast === 'function') showToast("Internet uzildi. Oflayn rejimdasiz!");
});

window.addEventListener('online', () => {
    if (typeof showToast === 'function') showToast("Internet qayta tiklandi!");
});

function initTypingEffect() {
    const titleElem = document.getElementById('typeTitle');
    if (!titleElem) return;

    // So'zlar orasidagi probel aniq ko'rsatildi
    const fullText = "Ahmadbek Majmuasi"; 
    titleElem.textContent = "";
    let index = 0;

    function typeChar() {
        if (index < fullText.length) {
            titleElem.textContent += fullText.charAt(index);
            index++;
            setTimeout(typeChar, 100);
        }
    }

    setTimeout(typeChar, 400);
}

window.addEventListener('load', initTypingEffect);