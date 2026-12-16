/* Postavke uređivača za Bakinu kućicu (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Bakina kućica",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "bakina-kucica-gospic/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/bakina-kucica-gospic/",
  uploadDir: "img/uploads",
  phone: "+385912825357",
  email: "biljana.pavelic@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "kuca.html", name: "Kuća i cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-season-table]", ".season-tg"],
  v: 1
};
