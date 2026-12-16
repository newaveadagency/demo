/* Postavke uređivača za OPG Marijan Hrženjak (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "OPG Marijan Hrženjak",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "opg-hrzenjak-koprivnica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/opg-hrzenjak-koprivnica/",
  uploadDir: "img/uploads",
  phone: "+385989144493",
  email: "hrzenjak.marijan@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "proizvodi.html", name: "Proizvodi" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-draw]", ".bee", ".bee-path", ".seal svg"],
  v: 1
};
