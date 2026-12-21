/* Postavke uređivača za Seoski turizam Viki (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Seoski turizam Viki",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "seoski-turizam-viki-ozalj/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/seoski-turizam-viki-ozalj/",
  uploadDir: "img/uploads",
  phone: "+385915167737",
  email: "seoskiturizamviki@gmail.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2>Novi naslov</h2><p class="lead">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".hd{position:relative}.spot{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "ponuda.html", name: "Ponuda" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-open]", "[data-hours]"],
  v: 1
};
