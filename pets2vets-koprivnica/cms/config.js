/* Postavke uređivača za Pets2Vets Koprivnica (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Pets2Vets – veterinarska ambulanta Koprivnica",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "pets2vets-koprivnica/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/pets2vets-koprivnica/",
  uploadDir: "img/uploads",
  phone: "+38598751090",
  email: "",
  buttonClass: "btn btn-blue",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="lbl">Nova sekcija</span><h2 style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".marq-track", "[data-today]", "[data-hours]", "[data-price-count]"],
  v: 1
};
