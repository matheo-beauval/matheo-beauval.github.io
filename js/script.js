// Script du modèle CommunityPro, nettoyé et commenté.

// ----- Menu hamburger (téléphone) -----
const hamburger = document.querySelector(".hamburger"); // le bouton à 3 barres
const navMenu = document.querySelector(".nav-menu");    // la liste des liens

hamburger.addEventListener("click", () => {             // au clic sur le bouton…
  hamburger.classList.toggle("active");                 // …il se transforme en croix
  navMenu.classList.toggle("active");                   // …et le menu s'ouvre ou se ferme
});

// Referme le menu quand on clique sur un lien
document.querySelectorAll(".nav-link").forEach((link) =>
  link.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
  })
);

// ----- Interrupteur clair / sombre -----
const toggleSwitch = document.querySelector("#switch");

// Coche l'interrupteur si le thème actuel est sombre (réglé dans le <head>)
toggleSwitch.checked = document.documentElement.getAttribute("data-theme") === "dark";

toggleSwitch.addEventListener("change", (e) => {
  const theme = e.target.checked ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme); // change les couleurs (variables CSS)
  localStorage.setItem("theme", theme);                       // retient le choix pour la prochaine visite
});

// ----- Barre de navigation : change d'aspect dès qu'on descend -----
const navbar = document.querySelector(".navbar");
const majBarre = () => navbar.classList.toggle("scrolled", window.scrollY > 20);
majBarre();                                              // état correct dès le chargement
window.addEventListener("scroll", majBarre, { passive: true });

// ----- Lien du menu en doré pour la section affichée à l'écran -----
const liensSections = document.querySelectorAll('.nav-link[href^="#"]');
if ("IntersectionObserver" in window && liensSections.length) {
  const suivi = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      liensSections.forEach((lien) =>
        lien.classList.toggle("actif", lien.getAttribute("href") === "#" + entree.target.id)
      );
    });
  }, { rootMargin: "-45% 0px -50% 0px" });              // = la section qui passe au milieu de l'écran
  document.querySelectorAll("section[id], header[id]").forEach((s) => suivi.observe(s));
}

// ----- Année automatique dans le pied de page -----
const datee = document.querySelector("#datee");
if (datee) datee.textContent = new Date().getFullYear();

// ----- Effets qui suivent la souris (seulement avec une vraie souris) -----
const avecSouris = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (avecSouris) {
  // Halo doré : on donne à chaque carte la position de la souris (--mx, --my)
  document.querySelectorAll(".card, .skill-card, .glance").forEach((carte) => {
    carte.addEventListener("pointermove", (e) => {
      const r = carte.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      carte.style.setProperty("--mx", x + "px");
      carte.style.setProperty("--my", y + "px");
    });
  });
}

// ----- Ondes de signal en fond de l'accueil -----
// Cinq sinusoïdes dorées qui ondulent lentement, comme un signal sur un oscilloscope.
// Elles s'arrêtent quand l'accueil n'est plus à l'écran (économie de batterie)
// et restent figées si le visiteur a demandé moins d'animations.
const canvasOndes = document.querySelector(".waves");
if (canvasOndes && canvasOndes.getContext) {
  const ctx = canvasOndes.getContext("2d");
  const ONDES = [                                   // amplitude, longueur d'onde, vitesse, épaisseur, opacité
    { amp: 34, lg: 520, v: 0.35, ep: 1.2, op: 0.28 },
    { amp: 52, lg: 760, v: 0.22, ep: 1.6, op: 0.4 },
    { amp: 24, lg: 380, v: 0.5,  ep: 1,   op: 0.22 },
    { amp: 70, lg: 980, v: 0.16, ep: 2.2, op: 0.5 },
    { amp: 40, lg: 620, v: 0.28, ep: 1.3, op: 0.32 },
  ];
  let L = 0, H = 0, couleur = "154, 107, 18", t = 0, enCours = false, visible = true;

  const lireCouleur = () => {                       // reprend le doré du thème (clair ou sombre)
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--primary-color").trim();
    const n = parseInt(hex.replace("#", ""), 16);
    if (!isNaN(n)) couleur = `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  };
  const redimensionner = () => {
    const r = canvasOndes.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    L = r.width; H = r.height;
    canvasOndes.width = L * dpr; canvasOndes.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const dessiner = () => {
    ctx.clearRect(0, 0, L, H);
    const base = H * 0.74;                          // les ondes passent sous les boutons de l'accueil
    ONDES.forEach((o, i) => {
      const respire = 0.65 + 0.35 * Math.sin(t * 0.4 + i * 1.3);   // l'amplitude gonfle et dégonfle
      ctx.beginPath();
      for (let x = 0; x <= L; x += 4) {
        const y = base + (i - 2) * 14
          + Math.sin((x / o.lg) * Math.PI * 2 + t * o.v * 2 + i) * o.amp * respire
          + Math.sin((x / (o.lg * 0.37)) + t * o.v) * o.amp * 0.18;  // petite harmonique
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(${couleur}, ${o.op})`;
      ctx.lineWidth = o.ep;
      ctx.stroke();
    });
  };
  const boucle = () => {
    if (!visible || document.hidden) { enCours = false; return; }
    t += 0.016;
    dessiner();
    requestAnimationFrame(boucle);
  };
  const demarrer = () => { if (!enCours && !calme) { enCours = true; requestAnimationFrame(boucle); } };

  lireCouleur(); redimensionner(); dessiner();     // une image fixe tout de suite (et pour toujours si "calme")
  window.addEventListener("resize", () => { redimensionner(); dessiner(); });
  new MutationObserver(() => { lireCouleur(); dessiner(); })        // changement de thème
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", demarrer);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; demarrer(); })
      .observe(document.querySelector("#hero"));
  }
  demarrer();
}

// ----- Chiffres qui défilent dans la carte "En bref" -----
// 0 → 4, 0 → 13… en ralentissant à la fin, une seule fois au chargement. Le suffixe (ex. "ʳᵉ" de "1ʳᵉ") est gardé.
const compter = (el) => {
  const texte = el.dataset.final.trim();          // la valeur écrite dans le HTML
  const fin = parseInt(texte, 10);
  const suffixe = texte.slice(String(fin).length);
  const debut = 0, duree = 1400;
  let t0 = null;
  const etape = (t) => {
    if (t0 === null) t0 = t;
    const p = Math.min((t - t0) / duree, 1);
    const ease = 1 - Math.pow(1 - p, 3);                  // démarre vite, finit en douceur
    el.textContent = Math.round(debut + (fin - debut) * ease) + suffixe;
    if (p < 1) requestAnimationFrame(etape);
    else el.classList.add("compte-fini");                // petit rebond final (CSS)
  };
  el.textContent = debut + suffixe;
  requestAnimationFrame(etape);
};
const chiffres = [...document.querySelectorAll(".glance strong")].filter((el) => !isNaN(parseInt(el.textContent, 10)));
if (chiffres.length && "IntersectionObserver" in window && !calme) {
  chiffres.forEach((el) => {
    el.dataset.final = el.textContent;                             // garde la valeur d'origine…
    el.textContent = el.textContent.trim().replace(/^\d+/, "0");   // …et affiche 0 en attendant
  });
  const obsChiffres = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      chiffres.forEach((el, i) => setTimeout(() => compter(el), 250 + i * 150)); // en cascade
      obsChiffres.disconnect();                          // une seule fois
    });
  }, { threshold: 0.4 });
  obsChiffres.observe(document.querySelector(".glance"));
}

// L'apparition en fondu au défilement a été retirée : seul l'accueil entre une fois au chargement (CSS, data-enter).
