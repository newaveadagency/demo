/* Postavke uređivača za AV-AV Zadar (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "AV-AV",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "av-av-zadar/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/av-av-zadar/",
  uploadDir: "img/uploads",
  phone: "+38523305181",
  email: "av.av.sisanjepasa@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<section class="sec"><div class="wrap"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px;font-size:clamp(36px,4.6vw,60px)">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div></section>',
  canvasCss: ".nav{position:relative}.lb{display:none!important}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "usluge.html", name: "Salon i veterina" },
    { file: "galerija.html", name: "Galerija" }
  ],
  dynamic: {},
  locked: ["[data-open]", "[data-hours]"],
  v: 1
};
