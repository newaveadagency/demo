/* Postavke uređivača za Konobu Vinko (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Konoba Vinko",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "konoba-vinko-konjevrate/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/konoba-vinko-konjevrate/",
  uploadDir: "img/uploads",
  phone: "+38522778750",
  email: "reservations@konobavinko.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="num">Nova sekcija</span><div><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "kuhinja.html", name: "Kuhinja" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
