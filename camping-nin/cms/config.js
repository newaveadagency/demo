/* Postavke uređivača za Camping Nin (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Camping Nin",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "camping-nin/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/camping-nin/",
  uploadDir: "img/uploads",
  phone: "+38523264797",
  email: "info@campingnin.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><p class="kicker">Nova sekcija</p><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "smjestaj.html", name: "Smještaj i cijene" }
  ],
  dynamic: {},
  locked: ["[data-count]"],
  v: 1
};
