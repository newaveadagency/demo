/* Postavke uređivača za Restoran Lav (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Restoran Lav",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "restoran-lav-sveti-petar-ludbreg/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/restoran-lav-sveti-petar-ludbreg/",
  uploadDir: "img/uploads",
  phone: "+38542605217",
  email: "info@restoran-lav.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 class="h2" style="margin-top:18px">Novi naslov</h2><p class="lead" style="margin-top:18px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.hgal.pin{height:auto!important}.hgal.pin .stick{position:static;height:auto}.hgal.pin .rail{transform:none!important;overflow-x:auto}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "sala.html", name: "Sala i proslave" },
    { file: "vina.html", name: "Vinska cesta" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".marquee", ".route"],
  v: 1
};
