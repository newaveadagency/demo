/* Postavke uređivača za Pizzeriju Napoli Labin (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Pizzeria Napoli",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "pizzeria-napoli-labin/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/pizzeria-napoli-labin/",
  uploadDir: "img/uploads",
  phone: "+38552852261",
  email: "info@pizzeria-napoli.com.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 class="h2" style="margin-top:12px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.marq-track{animation:none}.filters{position:relative;top:0}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours] tr"],
  v: 1
};
