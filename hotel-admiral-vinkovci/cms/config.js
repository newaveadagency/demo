/* Postavke uređivača za Hotel Admiral Vinkovci (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Hotel Admiral Vinkovci",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "hotel-admiral-vinkovci/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/hotel-admiral-vinkovci/",
  uploadDir: "img/uploads",
  phone: "+385913322254",
  email: "hotel.admiral.recepcija@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.menu{position:static!important;opacity:1!important;visibility:visible!important;transform:none!important;flex-direction:row!important;flex-wrap:wrap;box-shadow:none!important;background:none!important;padding:0!important}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "sobe.html", name: "Sobe i cijene" },
    { file: "jelovnik.html", name: "Restoran i jelovnik" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".ptable .val[data-p]"],
  v: 1
};
