/* Postavke uređivača za Restoran Cantinetta (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Restoran Cantinetta",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "cantinetta-skradin/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/cantinetta-skradin/",
  uploadDir: "img/uploads",
  phone: "+385911506434",
  email: "cantinetta.skradin@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="eyebrow">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".hd{position:relative}.mob{position:static}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "jelovnik.html", name: "Jelovnik i vina" }
  ],
  dynamic: {},
  locked: ["[data-count]"],
  v: 1
};
