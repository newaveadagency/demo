/* Postavke uređivača za KAM-BOR Stolariju (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "KAM-BOR Stolarija",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "kam-bor-stolarija-pozega/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/kam-bor-stolarija-pozega/",
  uploadDir: "img/uploads",
  phone: "+38598711106",
  email: "kambor@kambor.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-head"><span class="kick">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".nav{position:relative}.gridlines{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "proizvodi.html", name: "Proizvodi" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", ".spec-draw"],
  v: 1
};
