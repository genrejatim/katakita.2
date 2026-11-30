const defaultPlayer = {
  name: "Guest Explorer",
  xp: 0,
  completed: 0,
  badges: [],
  activities: []
};

let player = loadPlayer();

function loadPlayer() {
  try {
    const saved = JSON.parse(localStorage.getItem("katakita_v2"));
    return saved && typeof saved === "object"
      ? {...defaultPlayer,...saved}
      : {...defaultPlayer};
  } catch {
    return {...defaultPlayer};
  }
}

function savePlayer() {
  localStorage.setItem("katakita_v2", JSON.stringify(player));
}

function getLevel() {
  return Math.floor(player.xp / 100) + 1;
}

function getRank() {
  const level = getLevel();
  if (level >= 10) return "Master Explorer";
  if (level >= 7) return "Super Explorer";
  if (level >= 4) return "Pro Explorer";
  if (level >= 2) return "Explorer";
  return "Beginner";
}

function awardXP(amount, activity) {
  const oldLevel = getLevel();

  player.xp += amount;
  player.completed++;

  player.activities.unshift({
    name: activity,
    xp: amount,
    date: new Date().toLocaleString("id-ID")
  });

  player.activities = player.activities.slice(0,10);

  const newLevel = getLevel();

  if (newLevel > oldLevel) {
    showToast("🎉 LEVEL UP! Kamu sekarang level " + newLevel);
    celebrate();
  } else {
    showToast("⚡ +" + amount + " XP berhasil didapat!");
  }

  checkBadges();
  savePlayer();
  updateUI();
}

function checkBadges() {
  const rules = [
    {id:"first",name:"First Step",icon:"🌱",test:()=>player.completed>=1},
    {id:"five",name:"Getting Started",icon:"🔥",test:()=>player.completed>=5},
    {id:"ten",name:"Dedicated Learner",icon:"📚",test:()=>player.completed>=10},
    {id:"xp500",name:"XP Collector",icon:"⚡",test:()=>player.xp>=500},
    {id:"xp1000",name:"Rising Star",icon:"🌟",test:()=>player.xp>=1000}
  ];

  rules.forEach(badge=>{
    if (badge.test() && !player.badges.includes(badge.id)) {
      player.badges.push(badge.id);
      showToast("🏆 Badge unlocked: " + badge.name);
    }
  });
}

function updateUI() {
  const level = getLevel();
  const currentXP = player.xp % 100;

  const ids = {
    headerXP: player.xp,
    homeXP: player.xp,
    dashXP: player.xp,
    homeLevel: level,
    dashLevel: level,
    levelNumber: String(level).padStart(2,"0"),
    homeRank: getRank(),
    dashRank: getRank(),
    homeCompleted: player.completed,
    dashCompleted: player.completed,
    dashBadges: player.badges.length,
    profileXP: player.xp,
    profileLevel: level,
    profileCompleted: player.completed
  };

  Object.entries(ids).forEach(([id,value])=>{
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  });

  const progress = document.getElementById("levelProgress");
  if(progress) progress.style.width = currentXP + "%";

  const progressText = document.getElementById("progressText");
  if(progressText) progressText.textContent = currentXP + " / 100 XP";

  const name = document.getElementById("profileName");
  if(name) name.textContent = player.name;

  const avatar = document.getElementById("headerAvatar");
  if(avatar) avatar.textContent = player.name.charAt(0).toUpperCase();

  renderActivities();
  renderAchievements();
}

function renderActivities() {
  const el = document.getElementById("activityList");
  if(!el) return;

  if(!player.activities.length) {
    el.innerHTML = "<p>Belum ada aktivitas. Yuk mulai tantangan pertamamu!</p>";
    return;
  }

  el.innerHTML = player.activities.map(item=>`
    <div class="activity-item">
      <span>⚡</span>
      <b>${escapeHTML(item.name)}</b>
      <small>+${item.xp} XP</small>
    </div>
  `).join("");
}

function renderAchievements() {
  const el = document.getElementById("achievementGrid");
  if(!el) return;

  const badges = [
    ["first","🌱","First Step","Selesaikan aktivitas pertama."],
    ["five","🔥","Getting Started","Selesaikan 5 aktivitas."],
    ["ten","📚","Dedicated Learner","Selesaikan 10 aktivitas."],
    ["xp500","⚡","XP Collector","Kumpulkan 500 XP."],
    ["xp1000","🌟","Rising Star","Kumpulkan 1000 XP."]
  ];

  el.innerHTML = badges.map(b=>{
    const unlocked = player.badges.includes(b[0]);
    return `
      <div class="badge-card ${unlocked?"":"locked"}">
        <div class="badge-icon">${b[1]}</div>
        <h3>${b[2]}</h3>
        <p>${b[3]}</p>
        <small>${unlocked?"✓ UNLOCKED":"🔒 LOCKED"}</small>
      </div>
    `;
  }).join("");
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(()=>toast.remove(),3000);
}

function celebrate() {
  if(typeof confetti === "function") {
    confetti({
      particleCount:100,
      spread:75,
      origin:{y:.65}
    });
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

function changeUsername() {
  const name = prompt("Masukkan nama tampilan baru:",player.name);
  if(name && name.trim()) {
    player.name = name.trim().slice(0,30);
    savePlayer();
    updateUI();
    showToast("Profil berhasil diperbarui!");
  }
}

function resetProgress() {
  if(confirm("Yakin ingin menghapus seluruh progres?")) {
    player = {...defaultPlayer};
    savePlayer();
    updateUI();
    showToast("Progress berhasil direset.");
  }
}
