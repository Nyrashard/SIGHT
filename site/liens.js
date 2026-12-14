// Les liens du site, à un seul endroit.
// Vide = le bouton affiche « Bientôt disponible ».
var LIENS = {
  mensuel: "",   // lien de paiement Stripe, formule mensuelle : https://buy.stripe.com/…
  annuel: "",    // lien de paiement Stripe, formule annuelle
  depot: "Nyrashard/SIGHT"   // où sont publiés les installateurs (GitHub Releases)
};

(function () {
  // Payment buttons: <a data-pay="mensuel">. A button that leads nowhere says so.
  var open = false;
  document.querySelectorAll("[data-pay]").forEach(function (b) {
    var url = LIENS[b.dataset.pay];
    if (/^https:\/\//.test(url)) { b.href = url; open = true; return; }
    b.removeAttribute("href");
    b.classList.add("off");
    b.setAttribute("aria-disabled", "true");
    b.textContent = "Bientôt disponible";
  });
  document.querySelectorAll("[data-pay-soon]").forEach(function (e) { e.hidden = open; });
  document.querySelectorAll("[data-pay-open]").forEach(function (e) { e.hidden = !open; });

  // Download button: the installer of the latest published version.
  var dl = document.querySelector("[data-download]");
  if (!dl) return;
  var info = document.querySelector("[data-download-info]");
  function none(text) {
    dl.removeAttribute("href");
    dl.classList.add("off");
    dl.setAttribute("aria-disabled", "true");
    dl.textContent = "Téléchargement bientôt disponible";
    info.textContent = text;
  }
  fetch("https://api.github.com/repos/" + LIENS.depot + "/releases/latest").then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    var exe = d && (d.assets || []).find(function (a) { return /^Setup-SIGHT-.*\.exe$/.test(a.name); });
    if (!exe) { none("L'installateur n'est pas encore publié. Garde ta clé, elle restera valable."); return; }
    dl.href = exe.browser_download_url;
    info.textContent = "Version " + d.tag_name.replace(/^v/, "") + " · " +
      Math.round(exe.size / 1048576) + " Mo · Windows 10 et 11, 64 bits";
  }).catch(function () {
    // GitHub's API did not answer: its download page still works.
    dl.href = "https://github.com/" + LIENS.depot + "/releases/latest";
  });
})();
