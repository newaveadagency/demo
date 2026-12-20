/* Postavke uređivača za Karlić Tartufi (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Karlić Tartufi",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "karlic-tartufi-buzet/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/karlic-tartufi-buzet/",
  uploadDir: "img/uploads",
  phone: "+38552667304",
  email: "info@karlictartufi.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="num mono">Nova sekcija</span><div><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div></div>',
  canvasCss: ".hd{position:relative}.grid-bg{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "proizvodi.html", name: "Proizvodi" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-season]", ".season .m"],
  v: 1
};
