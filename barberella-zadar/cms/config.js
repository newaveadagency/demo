/* Postavke uređivača za Barberella Barbershop (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Barberella Barbershop",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "barberella-zadar/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/barberella-zadar/",
  uploadDir: "img/uploads",
  phone: "+385955345335",
  email: "babinkristina@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><p class="kick">Nova sekcija</p><h2 class="big" style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:18px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.marq-t{animation:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-status] .st-txt", "[data-total]", "[data-list]", "[data-dur]"],
  v: 1
};
