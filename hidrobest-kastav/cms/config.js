/* Postavke uređivača za HIDROBEST (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "HIDROBEST",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "hidrobest-kastav/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/hidrobest-kastav/",
  uploadDir: "img/uploads",
  phone: "+385982130077",
  email: "hidrobest.kastav@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="no">Novo</span><div><h2>Novi naslov</h2><p>Kliknite ovdje i upišite tekst.</p></div></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "reference.html", name: "Reference" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".stamp", ".band"],
  v: 1
};
