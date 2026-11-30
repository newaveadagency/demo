/* Postavke uređivača za Pizzeria Garfild (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Pizzeria Garfild",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "pizzeria-garfild-bjelovar/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/pizzeria-garfild-bjelovar/",
  uploadDir: "img/uploads",
  phone: "+38543222039",
  email: "",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap" style="padding:80px 0"><p class="eyebrow">Nova sekcija</p><h2 class="h2">Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.tools{position:relative;top:0}.marquee .track{animation:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours] tr", "[data-basket]", "[data-empty]", "[data-sz-price]"],
  v: 1
};
