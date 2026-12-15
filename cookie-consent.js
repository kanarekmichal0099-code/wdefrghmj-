(function () {
  "use strict";

  const KEY = "diminet-consent-v1";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); }
    catch (_) { return null; }
  };
  const saved = read();
  const valid = saved && saved.version === 1 && typeof saved.firebase === "boolean";
  const state = { firebase: !!(valid && saved.firebase) };

  window.DimiConsent = {
    allows: category => category === "essential" || (category === "firebase" && state.firebase),
    open: () => { const dialog = document.getElementById("dimi-consent"); if (dialog) dialog.hidden = false; }
  };

  const style = document.createElement("style");
  style.textContent = `
    #dimi-consent[hidden]{display:none!important}
    #dimi-consent{position:fixed;inset:auto 0 0;z-index:2147483000;padding:16px;background:#101826f2;color:#f4f7fb;font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 -8px 32px #0005}
    #dimi-consent .dc-box{max-width:980px;margin:auto}
    #dimi-consent h2{font-size:19px;margin:0 0 6px}
    #dimi-consent p{margin:0 0 12px;color:#d0d9e5}
    #dimi-consent .dc-actions{display:flex;flex-wrap:wrap;gap:8px}
    #dimi-consent button,#dimi-privacy{border:1px solid #9db3cc;border-radius:8px;padding:9px 13px;background:#1c293a;color:#fff;font:600 14px system-ui;cursor:pointer}
    #dimi-consent button:hover,#dimi-privacy:hover{background:#2b405b}
    #dimi-consent button.dc-primary{background:#1769d2;border-color:#1769d2}
    #dimi-consent .dc-options{margin:12px 0;padding:10px 12px;border:1px solid #506079;border-radius:8px}
    #dimi-consent label{display:flex;align-items:flex-start;gap:9px;font-weight:650}
    #dimi-consent label input{margin-top:4px;accent-color:#58a6ff}
    #dimi-consent small{display:block;color:#c3cede;font-weight:400}
    #dimi-privacy{position:fixed;left:10px;bottom:10px;z-index:2147482999;font-size:12px;padding:6px 10px;opacity:.88}
    @media(max-width:520px){#dimi-consent{padding:12px}#dimi-consent .dc-actions button{flex:1 1 135px}}
  `;
  document.head.appendChild(style);

  const root = document.createElement("section");
  root.id = "dimi-consent";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-labelledby", "dimi-consent-title");
  root.setAttribute("aria-modal", "true");
  root.hidden = !!valid;
  root.innerHTML = `<div class="dc-box">
    <h2 id="dimi-consent-title">Prywatność i usługi zewnętrzne</h2>
    <p>Strona zapisuje ustawienia gry w tej przeglądarce. Multiplayer w Mokrym Wężu 3 i Great Theft Auto łączy się z Firebase i używa anonimowego identyfikatora. Możesz odmówić tych usług; lokalne gry i zapisy pozostaną dostępne. Wybór możesz zmienić przyciskiem „Prywatność”.</p>
    <div class="dc-options" id="dimi-consent-options" hidden>
      <label><input type="checkbox" checked disabled> Niezbędne zapisy lokalne
        <small>Wymagane do zapamiętania tej decyzji oraz działania ustawień i zapisów gier.</small>
      </label>
      <label><input id="dimi-firebase-choice" type="checkbox"> Firebase — multiplayer
        <small>Łączy się z usługą Firebase, loguje anonimowo i obsługuje pokoje wieloosobowe.</small>
      </label>
    </div>
    <div class="dc-actions">
      <button type="button" data-action="reject">Odrzuć Firebase</button>
      <button type="button" data-action="settings">Ustawienia</button>
      <button type="button" class="dc-primary" data-action="accept">Akceptuj Firebase</button>
      <button type="button" data-action="save" hidden>Zapisz wybór</button>
    </div>
  </div>`;
  document.body.appendChild(root);

  const privacy = document.createElement("button");
  privacy.id = "dimi-privacy";
  privacy.type = "button";
  privacy.textContent = "Prywatność";
  privacy.setAttribute("aria-label", "Otwórz ustawienia prywatności");
  privacy.addEventListener("click", () => { root.hidden = false; });
  document.body.appendChild(privacy);

  const options = root.querySelector("#dimi-consent-options");
  const firebase = root.querySelector("#dimi-firebase-choice");
  const accept = root.querySelector('[data-action="accept"]');
  const saveButton = root.querySelector('[data-action="save"]');
  root.querySelector('[data-action="settings"]').addEventListener("click", () => {
    options.hidden = false;
    firebase.checked = state.firebase;
    accept.hidden = true;
    saveButton.hidden = false;
    firebase.focus();
  });
  function save(enabled) {
    state.firebase = !!enabled;
    try { localStorage.setItem(KEY, JSON.stringify({ version: 1, firebase: state.firebase, updatedAt: new Date().toISOString() })); }
    catch (_) {}
    root.hidden = true;
    window.dispatchEvent(new CustomEvent("diminet-consent-change", { detail: { firebase: state.firebase } }));
  }
  root.querySelector('[data-action="reject"]').addEventListener("click", () => save(false));
  accept.addEventListener("click", () => save(true));
  saveButton.addEventListener("click", () => save(firebase.checked));
  if (state.firebase) window.dispatchEvent(new CustomEvent("diminet-consent-change", { detail: { firebase: true } }));
})();
