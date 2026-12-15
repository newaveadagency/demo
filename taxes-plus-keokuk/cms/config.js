/* Editor settings for Taxes Plus */
window.CMS_CONFIG = {
  lang: "en",
  siteName: "Taxes Plus",
  owner: "newaveadagency",
  repo: "demo",
  basePath: "taxes-plus-keokuk/",
  branch: "main",
  siteUrl: "https://newaveadagency.github.io/demo/taxes-plus-keokuk/",
  uploadDir: "img/uploads",
  phone: "+13195247278",
  email: "matt@taxesplusia.com",
  buttonClass: "btn",
  activeClass: "on",
  sectionTemplate: '<div class="wrap"><div class="sec-head"><span class="mono">§ New section</span><h2>New heading</h2><p>Click here and type your text.</p></div></div>',
  pages: [
    { file: "index.html", name: "Home" },
    { file: "checklist.html", name: "Tax checklist" }
  ],
  dynamic: {},
  locked: ["[data-days]", "[data-done]", "[data-total]", "[data-year]", ".acc input"],
  v: 1
};
