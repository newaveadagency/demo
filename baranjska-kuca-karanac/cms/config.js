/* Postavke uređivača za Baranjsku kuću (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Baranjska kuća",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "baranjska-kuca-karanac/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/baranjska-kuca-karanac/",
  uploadDir: "img/uploads",
  phone: "+38531720180",
  email: "baranjskakuca@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="num">Nova sekcija</span><div><h2>Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "kuhinja.html", name: "Kuhinja" },
    { file: "smjestaj.html", name: "Smještaj" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
