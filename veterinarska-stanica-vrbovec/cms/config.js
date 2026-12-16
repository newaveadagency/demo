/* Postavke uređivača za Veterinarsku stanicu Vrbovec (demo) */
window.CMS_CONFIG = {
  lang: "hr",
  siteName: "Veterinarska stanica Vrbovec",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "veterinarska-stanica-vrbovec/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/veterinarska-stanica-vrbovec/",
  uploadDir: "img/uploads",
  phone: "+38512791432",
  email: "vsv@vsvrbovec.hr",
  buttonClass: "btn btn-blue",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><span class="lbl">Nova sekcija</span><h2 style="margin-top:16px">Novi naslov</h2><p class="lead" style="margin-top:16px">Kliknite ovdje i upišite tekst.</p></div>',
  canvasCss: ".nav{position:relative}",
  pages: [
    { file: "index.html", name: "Naslovnica" },
    { file: "kucni-ljubimci.html", name: "Kućni ljubimci" },
    { file: "lokacije.html", name: "Lokacije i radno vrijeme" }
  ],
  dynamic: {},
  locked: ["[data-count]", ".strip-track", "#lablist", "#labn"],
  v: 1
};
