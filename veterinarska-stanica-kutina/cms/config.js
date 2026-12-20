/* Postavke uređivača za Veterinarsku stanicu Kutina (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Veterinarska stanica Kutina",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "veterinarska-stanica-kutina/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/veterinarska-stanica-kutina/",
  uploadDir: "img/uploads",
  phone: "+38544680423",
  email: "info@vskutina.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "ambulante.html", name: "Ambulante" },
    { file: "usluge.html", name: "Usluge i sklonište" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]"],
  v: 1
};
