/* Postavke uređivača za Bombonetu (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Bomboneta",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "bomboneta-rijeka/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/bomboneta-rijeka/",
  uploadDir: "img/uploads",
  phone: "+38551631568",
  email: "info@bomboneta.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px;font-size:clamp(32px,4vw,52px)">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "ponuda.html", name: "Kolači i sladoled" },
    { file: "torte.html", name: "Torte po narudžbi" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
