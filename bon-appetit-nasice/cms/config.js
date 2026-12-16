/* Postavke uređivača za Bon Appetit Našice (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Bon Appetit Našice",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "bon-appetit-nasice/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/bon-appetit-nasice/",
  uploadDir: "img/uploads",
  phone: "+38531612111",
  email: "peicboris@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.tools{position:relative;top:0}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik" },
    { file: "catering.html", name: "Catering i plate" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]"],
  v: 1
};
