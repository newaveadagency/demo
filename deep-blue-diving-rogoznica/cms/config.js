/* Postavke uređivača za Deep Blue Diving (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Deep Blue Diving",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "deep-blue-diving-rogoznica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/deep-blue-diving-rogoznica/",
  uploadDir: "img/uploads",
  phone: "+38522295000",
  email: "info@db-diving.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="lbl">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "tecajevi.html", name: "Tečajevi" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]", "[data-year]", ".bubbles"],
  v: 1
};
