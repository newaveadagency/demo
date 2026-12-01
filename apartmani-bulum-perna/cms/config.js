/* Postavke uređivača za Apartmane Bulum, Perna (Pelješac) (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Apartmani Bulum",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "apartmani-bulum-perna/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/apartmani-bulum-perna/",
  uploadDir: "img/uploads",
  phone: "+385981630260",
  email: "",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 class="h2" style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.lb{display:none!important}.mbar{position:static}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "apartmani.html", name: "Apartmani" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".lb", ".route", ".tiles", ".pergola"],
  v: 1
};
