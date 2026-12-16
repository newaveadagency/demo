/* Postavke uređivača za Diving Center Poreč (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Diving Center Poreč",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "diving-center-porec/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/diving-center-porec/",
  uploadDir: "img/uploads",
  phone: "+38552433606",
  email: "info@divingcenter-porec.com",
  buttonClass: "btn btn-hot",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="eyebrow">Nova sekcija</span><h2 class="big">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative;background:#061428}.hx.pin{height:auto!important}.hx.pin .hx-stick{position:relative;height:auto}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "tecajevi.html", name: "PADI tečajevi" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-rotate]", "[data-gauge-val]", "[data-hx-bar]"],
  v: 1
};
