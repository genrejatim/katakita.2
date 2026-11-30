const pageTitles = {
  home:"Beranda",
  dashboard:"Dashboard",
  explore:"Explore",
  quiz:"Quiz Arena",
  games:"Game Zone",
  achievement:"Achievement",
  profile:"Profile"
};

function navigate(page) {
  document.querySelectorAll(".page").forEach(el=>{
    el.classList.remove("active");
  });

  const target = document.getElementById("page-"+page);
  if(!target) return;

  target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(el=>{
    el.classList.toggle("active",el.dataset.page===page);
  });

  document.getElementById("pageName").textContent =
    pageTitles[page] || "KATA KITA";

  document.getElementById("sidebar").classList.remove("open");

  if(page==="explore") renderExplore();
  if(page==="achievement") renderAchievements();
  if(page==="dashboard") updateUI();

  window.scrollTo({top:0,behavior:"smooth"});
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

function renderExplore() {
  const search = (
    document.getElementById("exploreSearch")?.value || ""
  ).toLowerCase();

  document.getElementById("categoryGrid").innerHTML =
    categories.map(c=>`
      <div class="category-card" onclick="filterMaterials('${c.category}')">
        <span>${c.icon}</span>
        <h3>${c.title}</h3>
        <p>${c.description}</p>
      </div>
    `).join("");

  const filtered = materials.filter(m=>
    (m.title+" "+m.description+" "+m.content).toLowerCase().includes(search)
  );

  document.getElementById("materialGrid").innerHTML =
    filtered.map(m=>`
      <div class="material-card" onclick="showMaterial(${m.id})">
        <span>${m.icon}</span>
        <h3>${m.title}</h3>
        <p>${m.description}</p>
        <p style="color:#398FE8;font-weight:800">Read More →</p>
      </div>
    `).join("");
}

function filterMaterials(category) {
  const filtered = materials.filter(m=>m.category===category);

  document.getElementById("materialGrid").innerHTML =
    filtered.map(m=>`
      <div class="material-card" onclick="showMaterial(${m.id})">
        <span>${m.icon}</span>
        <h3>${m.title}</h3>
        <p>${m.description}</p>
        <p style="color:#398FE8;font-weight:800">Read More →</p>
      </div>
    `).join("");
}

function showMaterial(id) {
  const material = materials.find(m=>m.id===id);
  if(!material) return;

  document.getElementById("materialDetail").innerHTML = `
    <span>${material.icon}</span>
    <h2>${escapeHTML(material.title)}</h2>
    <p>${escapeHTML(material.content)}</p>
    <br>
    <button class="btn-primary" onclick="navigate('quiz')">Test Your Knowledge →</button>
  `;

  document.getElementById("materialDetail").scrollIntoView({
    behavior:"smooth"
  });
}

function initAnimations() {
  if(typeof gsap!=="undefined") {
    gsap.from(".hero-content > *",{
      y:25,
      opacity:0,
      duration:.8,
      stagger:.12,
      ease:"power3.out"
    });

    gsap.from(".quick-card",{
      y:25,
      opacity:0,
      duration:.6,
      stagger:.12,
      delay:.3,
      ease:"power2.out"
    });
  }
}

window.addEventListener("DOMContentLoaded",()=>{
  renderExplore();
  updateUI();

  setTimeout(()=>{
    document.getElementById("loader").classList.add("hide");
    initAnimations();
  },1000);
});
