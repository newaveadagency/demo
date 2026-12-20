/* Postavke uređivača za Scuba centar Pag (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Scuba centar Pag",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "scuba-centar-pag/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/scuba-centar-pag/",
  uploadDir: "img/uploads",
  phone: "+38598209144",
  email: "info@scuba-pag.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><p class="eyebrow">Nova sekcija</p><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative;background:#0a2433}.depth{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".depth"],
  v: 1
};
