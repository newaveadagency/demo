/* Postavke uređivača za Lingua Centar Karlovac (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Lingua Centar",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "lingua-centar-karlovac/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/lingua-centar-karlovac/",
  uploadDir: "img/uploads",
  phone: "+38547421800",
  email: "lingua-centar@lingua-centar.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-h"><span class="kick">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div></div>',
  canvasCss: ".nav{position:relative}.tabs{position:relative;top:0}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "tecajevi.html", name: "Tečajevi" },
    { file: "prijevodi.html", name: "Prijevodi i učilište" }
  ],
  dynamic: {},
  locked: ["[data-count]"],
  v: 1
};
