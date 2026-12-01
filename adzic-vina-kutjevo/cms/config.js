/* Postavke uređivača za Adžić vina (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Adžić vina",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "adzic-vina-kutjevo/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/adzic-vina-kutjevo/",
  uploadDir: "img/uploads",
  phone: "+38534255340",
  email: "info@adzic.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "vina.html", name: "Vina" }
  ],
  dynamic: {},
  locked: ["[data-count]"],
  v: 1
};
