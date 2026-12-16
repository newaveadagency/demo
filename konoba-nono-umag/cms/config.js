/* Postavke uređivača za Konobu Nono (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Konoba Nono",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "konoba-nono-umag/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/konoba-nono-umag/",
  uploadDir: "img/uploads",
  phone: "+38552740160",
  email: "nono.petrovija@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><p class="eyebrow">Nova sekcija</p><div><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "ponuda.html", name: "Ponuda" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
