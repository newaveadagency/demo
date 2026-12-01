/* Postavke uređivača za Drvodjel d.o.o. (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Drvodjel d.o.o.",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "drvodjel-pozega/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/drvodjel-pozega/",
  uploadDir: "img/uploads",
  phone: "+385995772360",
  email: "info@drvodjel.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "radovi.html", name: "Naši radovi" },
    { file: "ponuda.html", name: "Okov i ploče" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]"],
  v: 1
};
