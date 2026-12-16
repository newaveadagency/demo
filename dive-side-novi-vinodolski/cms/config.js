/* Postavke uređivača za Dive Side (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Dive Side",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "dive-side-novi-vinodolski/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/dive-side-novi-vinodolski/",
  uploadDir: "img/uploads",
  phone: "+385993887589",
  email: "mail@dive-side.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap" style="padding:90px 24px"><span class="kick">Nova sekcija</span><h2 style="margin-top:14px">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}.depthbar{display:none}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "tecajevi.html", name: "Tečajevi i cjenik" },
    { file: "lokacije.html", name: "Lokacije ronjenja" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".depthbar", ".bubbles", ".torch"],
  v: 1
};
