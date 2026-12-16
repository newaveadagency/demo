/* Postavke uređivača za DIVA frizerski salon (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "DIVA frizerski salon",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "diva-frizerski-salon-petrinja/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/diva-frizerski-salon-petrinja/",
  uploadDir: "img/uploads",
  phone: "+385992147886",
  email: "diva.petrinja@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
