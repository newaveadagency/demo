/* Postavke uređivača za GRAS-Sisak (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "GRAS-Sisak",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "gras-sisak/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/gras-sisak/",
  uploadDir: "img/uploads",
  phone: "+38544526411",
  email: "igor@gras-sisak.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><div><span class="lab">Novi odjeljak</span><h2>Novi naslov</h2></div><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "reference.html", name: "Reference" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".ba input", ".lb"],
  v: 1
};
