// Blazor JavaScript initializer (loaded by blazor.web.js). The site's pages are static and work without script; this
// file only adds conveniences on top of them.
//
// Profile picture (F06 PP10; prototype option E): on Account, the pencil on the avatar opens the device's file
// chooser, the chosen photo is previewed in the avatar, and Save posts the page's own upload form. Without script
// the pencil is a plain link that shows the picture panel (PP09), so nothing here is required.
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function setupPicture(root = document) {
    const area = root.querySelector("[data-picture=on]");
    if (!area || area.dataset.ready) return;
    const pencil = area.querySelector("[data-picture-pencil]");
    const input = area.querySelector("#picture-file");
    const confirm = area.querySelector("[data-picture-confirm]");
    if (!pencil || !input || !confirm) return;
    area.dataset.ready = "1";
    area.classList.add("picture-js"); // hides the panel: the name card now does its job

    const avatar = pencil.querySelector(".avatar");
    const remove = area.querySelector("[data-picture-remove]");
    const result = area.querySelector("[data-picture-result]");
    const error = area.querySelector("[data-picture-error]");
    const errorText = area.querySelector("[data-picture-error-text]");
    const original = { html: avatar.innerHTML, className: avatar.className };
    let preview = null;

    if (remove) remove.hidden = false;

    const showError = text => {
        if (result) result.hidden = true;
        errorText.textContent = text;
        error.hidden = false;
    };
    const reset = () => {
        if (preview) URL.revokeObjectURL(preview);
        preview = null;
        input.value = "";
        avatar.className = original.className;
        avatar.innerHTML = original.html;
        confirm.hidden = true;
        if (remove) remove.hidden = false;
    };

    pencil.addEventListener("click", event => {
        event.preventDefault();
        input.click();
    });
    input.addEventListener("change", () => {
        const file = input.files && input.files[0];
        if (!file) return;
        error.hidden = true;
        // The server checks again and has the last word (PP03); these two save a round trip.
        if (!TYPES.includes(file.type)) { reset(); showError("That file isn't a JPEG, PNG or WebP photo."); return; }
        if (file.size > MAX_BYTES) { reset(); showError("That file is over 5 MB. Choose a smaller photo."); return; }
        if (preview) URL.revokeObjectURL(preview);
        preview = URL.createObjectURL(file);
        const image = document.createElement("img");
        image.alt = "";
        image.src = preview;
        avatar.className = original.className.replace(/\bt[1-3]\b/, "").trim() + " has-picture";
        avatar.replaceChildren(image);
        if (result) result.hidden = true;
        if (remove) remove.hidden = true;
        confirm.hidden = false;
        confirm.querySelector("[data-picture-save]").focus();
    });
    area.querySelector("[data-picture-cancel]").addEventListener("click", () => {
        reset();
        pencil.focus();
    });
}

// Loading and busy feedback (F18; DESIGN "Loading and busy feedback"; prototype moveTo, busyLabel). Every page works
// without these: they only show that the site is working.
const SHOW_AFTER = 300;     // D29: an indicator waits 300 ms, so a quick answer never flashes it,
const SHOW_AT_LEAST = 400;  // and once shown it stays 400 ms, so it never flickers.
const GIVE_UP = 12000;      // J1: a bar whose page never arrives hides itself.

// D33: the page-move bar. Blazor's enhanced navigation fetches the next page in the background. Its events carry no
// address, so the link pressed last is noted: a sort or page link that stays on the directory also dims the old
// results (E2). Links inside the chat panes are full page loads (data-enhance-nav="false"), with the browser's own
// indicator instead.
let pressed = null;
let showTimer = 0;
let giveUpTimer = 0;
let shownAt = 0;

const bar = () => document.querySelector("[data-pagebar]");

function dimResults(on) {
    const results = document.querySelector("[data-dir-results]");
    if (!results) return;
    results.classList.toggle("refreshing", on);
    if (on) results.setAttribute("aria-busy", "true"); else results.removeAttribute("aria-busy");
}

function startMove() {
    clearTimeout(showTimer);
    clearTimeout(giveUpTimer);
    const link = pressed && performance.now() - pressed.at < 1000 ? pressed.url : null;
    const staysOnDirectory = link?.pathname === "/" && location.pathname === "/";
    showTimer = setTimeout(() => {
        const el = bar();
        if (!el) return;
        el.hidden = false;
        shownAt = performance.now();
        if (staysOnDirectory) dimResults(true);
    }, SHOW_AFTER);
    giveUpTimer = setTimeout(endMove, GIVE_UP);
}

function endMove() {
    clearTimeout(showTimer);
    clearTimeout(giveUpTimer);
    pressed = null;
    const el = bar();
    const hide = () => {
        if (el) el.hidden = true;
        dimResults(false);
    };
    const left = el && !el.hidden ? SHOW_AT_LEAST - (performance.now() - shownAt) : 0;
    if (left > 0) setTimeout(hide, left); else hide();
}

// D36 (decided 2026-12-04): a static form's button marked data-busy shows its busy label (BusyLabel.razor) just after
// its form is sent, and stays disabled while the next page loads. Only after the submit event, so the button's own
// name and value are still posted. A page restored by Back is cleared. The server still makes a repeat harmless (D31).
const hideLabel = (label, hidden) => {
    if (!label) return;
    if (hidden) label.setAttribute("aria-hidden", "true"); else label.removeAttribute("aria-hidden");
};

function setBusy(button, busy) {
    button.disabled = busy;
    if (busy) button.setAttribute("aria-busy", "true"); else button.removeAttribute("aria-busy");
    const [idle, working] = button.querySelector(".label-stack")?.children ?? [];
    hideLabel(idle, busy);
    hideLabel(working, !busy);
}

// R10 and DESIGN Writes: while the connection notice shows, the chat panel's buttons that need the live connection are
// disabled, so a press is never silently lost; they come back with the connection. The composer reads data-offline.
function setOffline(offline) {
    document.documentElement.toggleAttribute("data-offline", offline);
    document.querySelectorAll("[data-needs-connection]").forEach(el => {
        if (offline && !el.disabled) {
            el.disabled = true;
            el.dataset.offlineDisabled = "1";
        } else if (!offline && el.dataset.offlineDisabled) {
            el.disabled = false;
            delete el.dataset.offlineDisabled;
        }
    });
}


// The profile editor (prototype editorParts): while typing, the listing checklist, its meter and the summary's count
// follow the fields, and the last save's result clears. "I work here now" turns its end month off. Leaving with unsaved
// changes asks first: the prototype's "Discard your changes?" for links inside the site, the browser's own question
// for a reload or another site. Without script the page still works; the checklist changes after a save.
let editorDirty = false;
const editorForm = () => document.querySelector("form[data-editor]");

function editorSteps(form) {
    const value = id => (document.getElementById(id)?.value ?? "").trim() !== "";
    return {
        "f-name": value("f-name"),
        "f-title": value("f-title"),
        "f-summary": value("f-summary"),
        "f-email": value("f-email"),
        "f-consent": !!document.getElementById("f-consent")?.checked,
        service: [...form.querySelectorAll('select[id^="f-svc-"][id$="-name"]')].some(s => s.value !== ""),
    };
}

function updateEditor() {
    const form = editorForm();
    const list = document.querySelector("[data-checklist]");
    if (!form || !list) return;
    const steps = editorSteps(form);
    const items = [...list.querySelectorAll("[data-step]")];
    let done = 0;
    for (const li of items) {
        const key = li.dataset.step;
        const ok = key in steps ? steps[key] : steps.service;
        li.classList.toggle("done", ok);
        if (ok) done++;
    }
    const text = list.querySelector("[data-checklist-text]");
    if (text) {
        if (done === items.length) {
            text.textContent = list.dataset.listed === "true" ? "Everything needed to be listed is filled in." : "Everything is filled in. Save to be listed.";
        } else {
            text.innerHTML = "";
            const strong = document.createElement("strong");
            strong.textContent = `${done} of ${items.length}`;
            text.append(strong, " details needed to be listed");
        }
    }
    const meter = list.querySelector("[data-meter]");
    if (meter && items.length) meter.style.width = `${Math.floor(done * 100 / items.length)}%`;
    const count = document.querySelector("#f-summary-hint [data-count]");
    const summary = document.getElementById("f-summary");
    if (count && summary) count.textContent = summary.value.length.toLocaleString("en-US");
}

function setEndMonth(box) {
    const end = box.closest(".row")?.querySelector('input[id$="-end"]');
    if (!end) return;
    end.disabled = box.checked;
    if (box.checked) end.value = "";
}

export function setupEditor() {
    editorDirty = false;
    const form = editorForm();
    if (!form) return;
    form.querySelectorAll("input[data-current]").forEach(setEndMonth);
}

function onEditorInput(e) {
    const form = e.target.closest?.("form[data-editor]");
    if (!form) return;
    editorDirty = true;
    if (e.target.matches?.("input[data-current]")) setEndMonth(e.target);
    const status = form.querySelector(".save-status");
    if (status && status.textContent) { status.textContent = ""; status.className = "save-status"; }
    updateEditor();
}

function askToDiscard(go) {
    const overlay = document.createElement("div");
    overlay.className = "overlay center";
    overlay.innerHTML = '<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="discard-title" aria-describedby="discard-text">' +
        '<h2 id="discard-title">Discard your changes?</h2><p id="discard-text">Your profile edits haven\'t been saved.</p>' +
        '<div class="actions"><button type="button" class="btn" data-keep>Keep editing</button>' +
        '<button type="button" class="btn btn-danger" data-discard>Discard</button></div></div>';
    const back = document.activeElement;
    const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey, true); back?.focus?.(); };
    const onKey = e => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    overlay.querySelector("[data-keep]").addEventListener("click", close);
    overlay.querySelector("[data-discard]").addEventListener("click", () => { editorDirty = false; overlay.remove(); document.removeEventListener("keydown", onKey, true); go(); });
    document.addEventListener("keydown", onKey, true);
    document.body.append(overlay);
    overlay.querySelector("[data-keep]").focus();
}

function guardEditorLink(e) {
    if (!editorDirty || !editorForm() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest?.("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && url.pathname === location.pathname && url.hash) return; // "Add: …" links on this page
    e.preventDefault();
    e.stopImmediatePropagation();
    askToDiscard(() => { location.href = url.href; });
}

// The theme toggle is a plain form, so the page loads again. The prototype keeps focus on the toggle, so the button
// that is shown after the load gets it back.
const THEME_FOCUS = "taxbuddy-theme-focus";

function restoreThemeFocus() {
    try {
        if (sessionStorage.getItem(THEME_FOCUS) !== "1") return;
        sessionStorage.removeItem(THEME_FOCUS);
    } catch { return; }
    const button = [...document.querySelectorAll(".theme-toggle button")].find(b => b.getClientRects().length > 0);
    button?.focus();
}

// F02 BD24 (prototype 'toggle-theme'): where the browser has view transitions and motion is allowed, the new theme is
// revealed as a circle growing from the switch, without a page load. The choice is posted to the same endpoint, which
// sets the cookie; if that fails the form is sent the plain way.
const motionOK = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;

function revealTheme(e) {
    const form = e.target;
    const button = e.submitter;
    if (!document.startViewTransition || !motionOK() || !button?.value) return false;
    e.preventDefault();
    const sendPlain = () => {
        try { sessionStorage.setItem(THEME_FOCUS, "1"); } catch { }
        const input = Object.assign(document.createElement("input"), { type: "hidden", name: button.name, value: button.value });
        form.append(input);
        form.submit();
    };
    fetch(form.action, { method: "POST", body: new FormData(form, button), redirect: "manual" })
        .then(response => {
            if (response.type !== "opaqueredirect" && !response.ok) { sendPlain(); return; }
            const box = button.getBoundingClientRect();
            const x = box.left + box.width / 2;
            const y = box.top + box.height / 2;
            const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            const change = document.startViewTransition(() => { document.documentElement.dataset.theme = button.value; });
            change.ready.then(() => document.documentElement.animate(
                { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
                { duration: 500, easing: "cubic-bezier(.65, 0, .35, 1)", pseudoElement: "::view-transition-new(root)" }));
            // The pressed button is hidden in the new theme; its partner takes focus, as after a plain load.
            change.updateCallbackDone.then(() => [...form.querySelectorAll("button")].find(b => b !== button)?.focus());
        })
        .catch(sendPlain);
    return true;
}

// F02 BD24: the content's entrance (app.css "BD24 motion") plays on every page load. An enhanced move patches the
// layout's main element in place, so the entrance is replayed here, only when the move reached another page.
let shownPath = location.pathname;

function replayEntrance() {
    if (location.pathname === shownPath) return;
    shownPath = location.pathname;
    const main = document.getElementById("main");
    if (!main) return;
    main.classList.remove("enter");
    void main.offsetWidth; // a reflow between the two, so the animations start again
    main.classList.add("enter");
}

// F02 BD26: an enhanced move keeps the account menu's element, open, so it is closed when the new page arrives.
function closePopovers() {
    document.querySelectorAll(":popover-open").forEach(p => p.hidePopover());
}

export function afterWebStarted(blazor) {
    restoreThemeFocus();
    document.addEventListener("submit", e => {
        if (!e.target.matches?.(".theme-toggle") || revealTheme(e)) return;
        try { sessionStorage.setItem(THEME_FOCUS, "1"); } catch { }
    }, true);
    setupPicture();
    setupEditor();
    // Moving between pages replaces the page's content without a full load.
    blazor.addEventListener("enhancedload", () => { setupPicture(); setupEditor(); restoreThemeFocus(); replayEntrance(); closePopovers(); });
    // F02 BD26: without anchor positioning the account menu has a fixed place, so it closes when the page scrolls.
    if (!CSS.supports("anchor-name: --a")) addEventListener("scroll", closePopovers, { passive: true });

    document.addEventListener("input", onEditorInput);
    document.addEventListener("change", onEditorInput);
    document.addEventListener("click", guardEditorLink, true);
    document.addEventListener("submit", e => { if (e.target.matches?.("form[data-editor]")) editorDirty = false; }, true);
    window.addEventListener("beforeunload", e => { if (editorDirty && editorForm()) e.preventDefault(); });

    document.addEventListener("click", e => {
        const link = e.target.closest?.("a[href]");
        pressed = link ? { url: new URL(link.href, location.href), at: performance.now() } : null;
    }, true);
    // Links inside the chat panes load the whole page (data-enhance-nav="false"). The prototype shows the page-move bar
    // for them too (BD19 "open a chat"), so it shows here after the same 300 ms, until the next page replaces this one.
    document.addEventListener("click", e => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.target.closest?.('[data-enhance-nav="false"] a[href]');
        if (!link || link.target || link.hasAttribute("download")) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
        startMove();
    });
    window.addEventListener("pageshow", e => { if (e.persisted) endMove(); });
    blazor.addEventListener("enhancednavigationstart", startMove);
    blazor.addEventListener("enhancednavigationend", endMove);

    document.addEventListener("submit", e => {
        const button = e.submitter;
        if (!button?.matches?.("[data-busy]")) return;
        setTimeout(() => { if (!e.defaultPrevented) setBusy(button, true); }, 0);
    });
    window.addEventListener("pageshow", e => {
        if (e.persisted) document.querySelectorAll('[data-busy][aria-busy="true"]').forEach(button => setBusy(button, false));
    });

    document.getElementById("components-reconnect-modal")
        ?.addEventListener("components-reconnect-state-changed", e => setOffline(e.detail?.state !== "hide"));
}
