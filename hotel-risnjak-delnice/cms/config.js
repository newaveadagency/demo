/* Postavke uređivača za Hotel Risnjak (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Hotel Risnjak",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "hotel-risnjak-delnice/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/hotel-risnjak-delnice/",
  uploadDir: "img/uploads",
  phone: "+38551508160",
  email: "info@hotel-risnjak.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "sobe.html", name: "Smještaj" },
    { file: "izleti.html", name: "Izleti" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-draw]", ".ring", ".twinkle"],
  v: 1
};
