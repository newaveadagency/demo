/* Postavke uređivača za Frizerski studio Ogledalce (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Frizerski studio Ogledalce",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "ogledalce-sesvete/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/ogledalce-sesvete/",
  uploadDir: "img/uploads",
  phone: "+385997766067",
  email: "info@fsogledalce.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.lenpick{position:relative;top:0}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]", ".lens", "#lb"],
  v: 1
};
