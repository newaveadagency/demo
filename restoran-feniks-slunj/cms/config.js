/* Postavke uređivača za Restoran Feniks (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Restoran Feniks",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "restoran-feniks-slunj/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/restoran-feniks-slunj/",
  uploadDir: "img/uploads",
  phone: "+38547778140",
  email: "feniks.slunj@hotmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="eyebrow">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-st]"],
  v: 1
};
