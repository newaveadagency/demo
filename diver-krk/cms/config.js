/* Postavke uređivača za Diver Krk (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Diver Krk",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "diver-krk/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/diver-krk/",
  uploadDir: "img/uploads",
  phone: "+385912222390",
  email: "info@diver-krk.hr",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="kick">Nova sekcija</span><h2 class="h2">Novi naslov</h2><p class="lead" style="margin-top:14px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative;background:#04162a}.gauge{display:none}.hs.pinned{height:auto}.hs.pinned .hs-pin{position:relative;height:auto}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "tecajevi.html", name: "Tečajevi" },
    { file: "cjenik.html", name: "Cjenik" }
  ],
  dynamic: {},
  locked: ["[data-count]", "[data-depth]", ".pk-out", ".bubbles"],
  v: 1
};
