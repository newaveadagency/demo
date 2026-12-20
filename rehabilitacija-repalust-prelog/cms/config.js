/* Postavke uređivača za Rehabilitacijski centar Repalust (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Rehabilitacijski centar Repalust",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "rehabilitacija-repalust-prelog/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/rehabilitacija-repalust-prelog/",
  uploadDir: "img/uploads",
  phone: "+385915496099",
  email: "repalust@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]"],
  v: 1
};
