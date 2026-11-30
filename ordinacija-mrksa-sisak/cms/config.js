/* Postavke uređivača za Ordinaciju dentalne medicine Vanda Mrkša (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Ordinacija dentalne medicine Vanda Mrkša",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "ordinacija-mrksa-sisak/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/ordinacija-mrksa-sisak/",
  uploadDir: "img/uploads",
  phone: "+38544522111",
  email: "odm.vanda.mrksa@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><span class="eyebrow">Novi odjeljak</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Usluge" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-today]", ".row[data-day]", ".prog", ".toc"],
  v: 1
};
