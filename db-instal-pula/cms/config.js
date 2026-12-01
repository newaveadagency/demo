/* Postavke uređivača za D.B. Instal (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "D.B. Instal",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "db-instal-pula/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/db-instal-pula/",
  uploadDir: "img/uploads",
  phone: "+385919354934",
  email: "info.dbinstal@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="kick">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" },
    { file: "galerija.html", name: "Galerija" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".lb", ".seal .ring"],
  v: 1
};
