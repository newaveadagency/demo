/* Postavke uređivača za IVA-Z d.o.o. (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "IVA-Z d.o.o.",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "iva-z-ivanic-grad/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/iva-z-ivanic-grad/",
  uploadDir: "img/uploads",
  phone: "+38512888754",
  email: "info@iva-z.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "asortiman.html", name: "Asortiman" },
    { file: "poslovnice.html", name: "Poslovnice" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-pipe]"],
  v: 1
};
