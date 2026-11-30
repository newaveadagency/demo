/* Postavke uređivača za Autosjaj-centar (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Autosjaj-centar",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "autosjaj-centar-koprivnica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/autosjaj-centar-koprivnica/",
  uploadDir: "img/uploads",
  phone: "+38548641150",
  email: "autosjaj.centar@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.progress{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]", "[data-wheel]", "[data-spin]", ".car"],
  v: 1
};
