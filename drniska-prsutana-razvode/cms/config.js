/* Postavke uređivača za Drnišku pršutanu (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Drniška pršutana",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "drniska-prsutana-razvode/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/drniska-prsutana-razvode/",
  uploadDir: "img/uploads",
  phone: "+38598370553",
  email: "nabava@drniska-prsutana.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:18px;font-size:clamp(2.2rem,4vw,3.4rem)">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovna" },
    { file: "proizvodi.html", name: "Proizvodi" },
    { file: "proizvodnja.html", name: "Proizvodnja" }
  ],
  dynamic: {},
  locked: ["[data-count]"],
  v: 1
};
