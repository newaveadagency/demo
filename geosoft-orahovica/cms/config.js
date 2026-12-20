/* Postavke uređivača za Geosoft Orahovica (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Geosoft Orahovica",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "geosoft-orahovica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/geosoft-orahovica/",
  uploadDir: "img/uploads",
  phone: "+385981832379",
  email: "geosoft.orahovica@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative;background:#071a3a}.hz-track{overflow-x:auto}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".rot", ".lcd"],
  v: 1
};
