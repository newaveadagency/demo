/* Postavke uređivača za Staru Vodenicu (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Stara Vodenica",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "stara-vodenica-klanjec/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/stara-vodenica-klanjec/",
  uploadDir: "img/uploads",
  phone: "+38549550577",
  email: "vodenica@staravodenica.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-hd"><div><span class="kick">Nova sekcija</span><h2>Novi naslov</h2></div><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".hd{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Bakina kuhinja" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".wheel"],
  v: 1
};
