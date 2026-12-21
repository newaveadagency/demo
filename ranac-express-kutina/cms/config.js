/* Postavke uređivača za Ranac Express (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Ranac Express",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "ranac-express-kutina/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/ranac-express-kutina/",
  uploadDir: "img/uploads",
  phone: "+385989439249",
  email: "marioranac82@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:16px;font-size:clamp(36px,4.6vw,60px)">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.hero,.phead{padding-top:60px}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-carline]"],
  v: 1
};
