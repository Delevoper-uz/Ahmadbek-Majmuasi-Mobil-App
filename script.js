if (window.lucide) lucide.createIcons();

// Toast Notification
function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    document.getElementById('themeIcon').setAttribute('data-lucide', isLight ? 'sun' : 'moon');
    lucide.createIcons();
    showToast(isLight ? "Yorug' rejim" : "Tungi rejim");
});

// Download Logic
let downloadCount = 1241;
const downloadBtn = document.getElementById('downloadBtn');
const dlProgress = document.getElementById('dlProgress');
const dlText = document.getElementById('dlText');

downloadBtn.addEventListener('click', () => {
    let progress = 0;
    dlText.innerText = "Yuklanmoqda...";
    
    const interval = setInterval(() => {
        progress += 10;
        dlProgress.style.width = progress + "%";
        
        if (progress >= 100) {
            clearInterval(interval);
            dlText.innerText = "Tayyor!";
            showToast("Yuklab olish boshlandi!");
            
            downloadCount++;
            document.getElementById('downloadCounter').innerText = downloadCount + "+";

            const a = document.createElement('a');
            a.href = 'app.apk';
            a.download = 'Ahmadbek_Majmuasi.apk';
            a.click();

            setTimeout(() => {
                dlProgress.style.width = "0%";
                dlText.innerText = "Yuklab olish (.APK)";
            }, 2000);
        }
    }, 120);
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
    modal.classList.add('active');
    document.body.classList.add('modal-open');
}

function closeModal() {
    Object.values(modals).forEach(m => m.classList.remove('active'));
    document.body.classList.remove('modal-open');
}

document.getElementById('openQrBtn').addEventListener('click', () => {
    openModal(modals.qr);
});

document.getElementById('openFeedbackBtn').addEventListener('click', () => openModal(modals.feedback));
document.getElementById('openChangelogBtn').addEventListener('click', () => openModal(modals.changelog));

document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', closeModal);
});

window.addEventListener('click', (e) => {
    Object.values(modals).forEach(modal => {
        if (e.target === modal) closeModal();
    });
});

document.getElementById('sendFeedbackBtn').addEventListener('click', () => {
    const text = document.getElementById('feedbackText').value;
    if (!text) return showToast("Iltimos, xabar yozing!");
    showToast("Xabaringiz yuborildi!");
    document.getElementById('feedbackText').value = "";
    closeModal();
});

// Init
window.addEventListener('load', () => {
    updateRope();
    initDraggable();
});
window.addEventListener('resize', updateRope);

function initOnlineCounter() {
    const onlineCountElem = document.getElementById('onlineCount');
    if (!onlineCountElem) return;

    // Lokal kompyuterda test qilish uchun ws://localhost:8000/ws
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
            // Ulanish uzilsa, 2 soniyadan keyin qayta ulanadi
            setTimeout(connect, 2000);
        };
    }

    connect();
}

window.addEventListener('load', initOnlineCounter);

// Alt + Shift + A hodisasi (To'g'rilangan variant)
window.addEventListener('keydown', (event) => {
    // Alt + Shift + A (yoki 'a' / 'Ф' / 'ф') bosilganini tekshirish
    if (event.altKey && event.shiftKey && (event.code === 'KeyA')) {
        event.preventDefault(); // Brauzer standart amallarini to'xtatish

        const statusElem = document.getElementById('liveStatusText');
        if (statusElem) {
            // Elementning hozirgi haqiqiy display holatini olish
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