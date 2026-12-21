/* Postavke uređivača za Autoškolu Milotić Pazin (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Autoškola Milotić",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "autoskola-milotic-pazin/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/autoskola-milotic-pazin/",
  uploadDir: "img/uploads",
  phone: "+38552622632",
  email: "milotic@mail.inet.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "kategorije.html", name: "Kategorije i vozila" },
    { file: "upis.html", name: "Upis" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-draw]", ".checker"],
  v: 1
};
