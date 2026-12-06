// نظام تسجيل الدخول المحلي وحفظ التقدم بدون قاعدة بيانات خارجية
const DEFAULT_USER = {
  id: "local-owner-1",
  email: "yousefqyb@gmail.com",
  password: "Shady Yousef",
  full_name: "Shady Yousef",
  status: "active"
};

const STORAGE_USERS_KEY = "framelab_users_v1";
const STORAGE_SESSION_KEY = "framelab_session_v1";
const STORAGE_PROGRESS_PREFIX = "framelab_progress_";

function getUsers() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
  } catch (e) {
    users = [];
  }
  const ownerIndex = users.findIndex(
    u => u.email.toLowerCase() === DEFAULT_USER.email.toLowerCase()
  );
  if (ownerIndex === -1) {
    users.push({ ...DEFAULT_USER });
  } else {
    users[ownerIndex] = { ...users[ownerIndex], ...DEFAULT_USER };
  }
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  return users;
}

const $ = s => document.querySelector(s);
const modal = $("#authModal"), msg = $("#authMessage");
const sharedFolder = "https://drive.google.com/drive/folders/19hwN7KaHFKRxczvJln3ryLEpRnewZrJi";

const lessons = [
  { n: 1, title: "مقدمة", resources: [] },
  { n: 2, title: "تحميل البرنامج", resources: [] },
  { n: 3, title: "الواجهة", resources: [] },
  { n: 4, title: "Resolution & FPS", resources: [] },
  { n: 5, title: "إدخال وتنظيم الملفات", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 6, title: "التقطيع", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 7, title: "تزامن الصوت", resources: [{ label: "ملفات تزامن الصوت", url: "https://drive.google.com/drive/folders/1KfauKh1TgrCpPwShAiuL3D3-jNioASCi" }] },
  { n: 8, title: "التحكم في الملفات", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 9, title: "تثبيت اللقطات", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 10, title: "إضافة وكتابة نص", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 11, title: "تحريك العناصر", resources: [] },
  { n: 12, title: "انتقالات الفيديو", resources: [] },
  { n: 13, title: "التأثيرات", resources: [] },
  { n: 14, title: "التصدير", resources: [] },
  { n: 15, title: "البروكسيات في التحرير", resources: [] },
  ...Array.from({ length: 5 }, (_, i) => ({ n: i + 16, title: `الدرس ${i + 16}`, resources: [] })),
  { n: 21, title: "أنواع العقد", resources: [{ label: "ملفات الدرس", url: sharedFolder }] },
  { n: 22, title: "سر التلوين", resources: [{ label: "موقع ACES Central", url: "https://acescentral.com/" }] },
  { n: 23, title: "التلوين", resources: [] },
  { n: 24, title: "أنواع العقد", resources: [] },
  { n: 25, title: "Fusion", resources: [] },
  { n: 26, title: "الدرس 26", resources: [] }
];

let currentUser = null, completed = new Set(), selectedLesson = 1;

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  msg.textContent = "";
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-close]").forEach(x => x.addEventListener("click", closeModal));
["#topLogin", "#heroLogin", "#priceLogin"].forEach(s => $(s).addEventListener("click", openModal));

document.querySelectorAll("[data-tab]").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === b));
    $("#loginForm").classList.toggle("hidden", b.dataset.tab !== "login");
    $("#signupForm").classList.toggle("hidden", b.dataset.tab !== "signup");
    msg.textContent = "";
  })
);

function showMessage(t) {
  msg.textContent = t;
}

// تسجيل الدخول
$("#loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase();
  const password = $("#loginPassword").value;
  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email && u.password === password);

  if (!user) {
    return showMessage("تعذر تسجيل الدخول: البريد الإلكتروني أو كلمة المرور غير صحيحة.");
  }

  localStorage.setItem(STORAGE_SESSION_KEY, user.email);
  enter(user);
});

// إنشاء حساب جديد
$("#signupForm").addEventListener("submit", e => {
  e.preventDefault();
  const fullName = $("#signupName").value.trim();
  const email = $("#signupEmail").value.trim().toLowerCase();
  const password = $("#signupPassword").value;
  const users = getUsers();

  if (users.some(u => u.email.toLowerCase() === email)) {
    return showMessage("هذا البريد الإلكتروني مسجل بالفعل. انتقل لتبويب تسجيل الدخول.");
  }

  const newUser = {
    id: "local-" + Date.now(),
    email,
    password,
    full_name: fullName || email,
    status: "active"
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  localStorage.setItem(STORAGE_SESSION_KEY, newUser.email);
  enter(newUser);
});

function enter(user) {
  currentUser = user;
  if (!user || user.status !== "active") {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    showMessage("حسابك موجود، لكن الاشتراك لم يتم تفعيله بعد.");
    return;
  }

  $("#studentName").textContent = user.full_name || user.email;
  $("#welcomeName").textContent = (user.full_name || "يا مبدع").split(" ")[0];
  $("#studentApp").classList.add("show");
  document.querySelector("main").style.display = "none";
  document.querySelector("footer").style.display = "none";
  document.querySelector(".topbar").style.display = "none";
  document.querySelectorAll(".ambient").forEach(x => (x.style.display = "none"));
  closeModal();
  loadProgress();
  renderLessons();
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PROGRESS_PREFIX + currentUser.email)) || [];
    completed = new Set(saved);
  } catch (e) {
    completed = new Set();
  }
  updateProgress();
}

function saveProgress() {
  if (!currentUser) return;
  localStorage.setItem(STORAGE_PROGRESS_PREFIX + currentUser.email, JSON.stringify([...completed]));
}

function updateProgress() {
  const n = completed.size, p = Math.round((n / 26) * 100);
  $("#progressNum").textContent = p + "%";
  $("#completedText").textContent = n + " من 26 درس";
  $("#progressBar").style.width = p + "%";
}

function renderLessons() {
  const markup = lessons
    .map(
      l =>
        `<button class="lesson-item ${selectedLesson === l.n ? "selected" : ""}" data-select-lesson="${l.n}"><span class="num">${
          completed.has(l.n) ? "✓" : String(l.n).padStart(2, "0")
        }</span><span><b>${l.title}</b><small>${
          l.resources.length ? `${l.resources.length} ملحق متاح` : "بدون ملحقات"
        } ${completed.has(l.n) ? "• مكتمل" : ""}</small></span></button>`
    )
    .join("");
  $("#lessonItems").innerHTML = markup;
  $("#homeLessons").innerHTML = lessons
    .slice(0, 4)
    .map(
      l =>
        `<div class="mini-lesson"><b>${l.title}</b><small>${
          completed.has(l.n) ? "مكتمل" : "درس تدريبي"
        }</small><br><button data-select-lesson="${l.n}">مشاهدة الدرس ←</button></div>`
    )
    .join("");
  document.querySelectorAll("[data-select-lesson]").forEach(b =>
    b.addEventListener("click", () => {
      selectLesson(Number(b.dataset.selectLesson));
      setView("lessons");
    })
  );
  selectLesson(selectedLesson || 1);
  renderResources();
}

function selectLesson(n) {
  const lesson = lessons.find(x => x.n === n);
  if (!lesson) return;
  selectedLesson = n;
  const frame = $("#coursePlayer");
  if (frame)
    frame.src = `https://www.youtube-nocookie.com/embed?listType=playlist&list=PLg9ps5Gu0MiCKBUYPb7HO-t8Xqbg3CXHM&index=${n - 1}`;
  $("#selectedLessonTitle").textContent = `${String(n).padStart(2, "0")} — ${lesson.title}`;
  $("#selectedLessonDescription").textContent = lesson.resources.length
    ? "شاهد الشرح ثم افتح ملحقات الدرس من الأسفل وطبّق بنفسك."
    : "شاهد شرح الفيديو من المشغل. لا توجد ملحقات مضافة لهذا الدرس حاليًا.";
  $("#selectedResources").innerHTML = lesson.resources.length
    ? lesson.resources
        .map(r => `<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.label} ↗</a>`)
        .join("")
    : '<span class="no-resource">لا توجد ملحقات لهذا الدرس</span>';
  document.querySelectorAll(".lesson-item").forEach(b =>
    b.classList.toggle("selected", Number(b.dataset.selectLesson) === n)
  );
  const done = $("#completeLesson");
  if (done) done.textContent = completed.has(n) ? "✓ تم إكمال الدرس" : "تحديد الدرس كمكتمل";
}

$("#completeLesson").addEventListener("click", markCurrentComplete);

function markCurrentComplete() {
  if (!currentUser) return;
  const n = selectedLesson;
  if (completed.has(n)) completed.delete(n);
  else completed.add(n);
  saveProgress();
  updateProgress();
  renderLessons();
}

function renderResources() {
  const withFiles = lessons.filter(l => l.resources.length);
  const root = $("#resourcesView");
  if (!root) return;
  const old = root.querySelector(".resource-empty");
  if (old) old.remove();
  let host = root.querySelector("#resourceCards");
  if (!host) {
    host = document.createElement("div");
    host.id = "resourceCards";
    host.className = "resource-grid";
    root.appendChild(host);
  }
  host.innerHTML = withFiles.length
    ? withFiles
        .map(
          l =>
            `<article class="resource-card"><span class="resource-number">الدرس ${String(l.n).padStart(
              2,
              "0"
            )}</span><h3>${l.title}</h3><div class="resource-links">${l.resources
              .map(r => `<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.label} ↗</a>`)
              .join("")}</div></article>`
        )
        .join("")
    : `<p>لا توجد ملحقات مضافة حاليًا.</p>`;
}

function setView(name) {
  ["home", "lessons", "resources"].forEach(v =>
    $("#" + v + "View").classList.toggle("hidden", v !== name)
  );
  document.querySelectorAll(".side-link[data-view]").forEach(b =>
    b.classList.toggle("active", b.dataset.view === name)
  );
  $("#viewTitle").textContent = {
    home: "الرئيسية",
    lessons: "دروس الكورس",
    resources: "الملحقات"
  }[name];
}

document.querySelectorAll("[data-view]").forEach(b =>
  b.addEventListener("click", () => setView(b.dataset.view))
);
document.querySelectorAll("[data-goto]").forEach(b =>
  b.addEventListener("click", () => setView(b.dataset.goto))
);

$("#logout").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_SESSION_KEY);
  location.reload();
});

// استعادة الجلسة تلقائياً إذا كنت مسجلاً للدخول مسبقاً
(function restoreSession() {
  const users = getUsers();
  const savedEmail = localStorage.getItem(STORAGE_SESSION_KEY);
  if (savedEmail) {
    const user = users.find(u => u.email.toLowerCase() === savedEmail.toLowerCase());
    if (user) enter(user);
  }
})();
