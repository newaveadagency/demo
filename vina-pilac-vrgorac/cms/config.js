/* Postavke uređivača za Vinariju Pilač (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Vinarija Pilač",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "vina-pilac-vrgorac/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/vina-pilac-vrgorac/",
  uploadDir: "img/uploads",
  phone: "+385992751888",
  email: "info@vina-pilac.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "vina.html", name: "Vina i cijene" },
    { file: "posjet.html", name: "Posjet i kušaonica" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-draw]", ".marquee .track"],
  v: 1
};
