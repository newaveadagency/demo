/* Postavke uređivača za Auto-Stop (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Auto-Stop",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "auto-stop-slavonski-brod/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/auto-stop-slavonski-brod/",
  uploadDir: "img/uploads",
  phone: "+38535272300",
  email: "autostop.sb@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap" style="padding:90px 24px"><span class="kick">Nova sekcija</span><h2 style="margin-top:12px;font-size:3rem">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovna" },
    { file: "bicikli.html", name: "Ponuda bicikala" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".draw"],
  v: 1
};
