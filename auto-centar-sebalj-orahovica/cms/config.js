/* Postavke uređivača za Auto centar Šebalj (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Auto centar Šebalj",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "auto-centar-sebalj-orahovica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/auto-centar-sebalj-orahovica/",
  uploadDir: "img/uploads",
  phone: "+385911232214",
  email: "acsebalj@hotmail.de",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.hero{padding-top:60px}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge i cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]", "[data-gauge]"],
  v: 1
};
