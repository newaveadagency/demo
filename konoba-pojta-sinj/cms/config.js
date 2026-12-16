/* Postavke uređivača za Konobu Pojta (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Konoba Pojta",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "konoba-pojta-sinj/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/konoba-pojta-sinj/",
  uploadDir: "img/uploads",
  phone: "+385955484698",
  email: "andrijazorica@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><p class="kicker">Nova sekcija</p><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative}.mnav{position:relative;top:0}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik" }
  ],
  dynamic: {},
  locked: ["[data-open]", "[data-hours]"],
  v: 1
};
