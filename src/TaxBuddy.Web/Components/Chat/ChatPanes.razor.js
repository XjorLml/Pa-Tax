// F07 composer (prototype composerHTML). The text and the message's ID are kept in this tab's session storage, so a
// lost connection or a reload keeps them (R10), and sending the same draft again stores one message (BR04). Nothing
// is ever sent in the background: only a press of Send or Enter sends.
const MAX = 2000;
const PREFIX = "taxbuddy:chat-draft:";
const OFFLINE = "You're offline. Your message wasn't sent and is still here.";

const read = key => {
    try { return JSON.parse(sessionStorage.getItem(PREFIX + key) || "null"); } catch { return null; }
};
const write = (key, value) => {
    try { value ? sessionStorage.setItem(PREFIX + key, JSON.stringify(value)) : sessionStorage.removeItem(PREFIX + key); } catch { }
};
const newId = () => crypto.randomUUID();
const finePointer = () => matchMedia("(pointer: fine)").matches;
// F18 (R10): the page script marks the page offline while the connection notice shows; Send waits for the connection.
const offline = () => document.documentElement.hasAttribute("data-offline");

export function init(root, dotnet, key, fallbackKey) {
    const form = root.querySelector("[data-chat-composer]");
    if (!form || form.dataset.ready) return;
    form.dataset.ready = "1";
    const field = form.querySelector("textarea");
    const button = form.querySelector("button[type=submit]");
    const status = form.querySelector("[data-composer-status]");
    const count = form.querySelector("[data-composer-count]");
    const hint = finePointer() ? "Enter to send · Shift+Enter for a new line" : "";

    // A visitor's draft for this accountant moves into the conversation once it exists.
    let draft = read(key);
    if (!draft && fallbackKey) {
        draft = read(fallbackKey);
        if (draft) { write(key, draft); write(fallbackKey, null); }
    }
    let id = draft?.id || newId();
    if (draft?.text && !field.value) field.value = draft.text;
    let sending = false;
    let error = "";

    const update = () => {
        const length = field.value.length;
        count.textContent = `${length.toLocaleString("en-US")} / ${MAX.toLocaleString("en-US")}`;
        count.classList.toggle("over", length > MAX);
        button.disabled = sending || offline() || !field.value.trim() || length > MAX;
        status.innerHTML = "";
        if (error) {
            const span = document.createElement("span");
            span.className = "err";
            span.textContent = error;
            status.append(span);
        } else {
            status.textContent = hint;
        }
        field.style.height = "auto";
        field.style.height = `${Math.min(field.scrollHeight + 2, 120)}px`;
    };
    const save = () => write(key, field.value ? { text: field.value, id } : null);

    field.addEventListener("input", () => { error = ""; save(); update(); });
    field.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing && finePointer()) {
            e.preventDefault();
            if (!button.disabled) form.requestSubmit();
        }
    });
    root.querySelectorAll("[data-starter]").forEach(chip => chip.addEventListener("click", () => {
        field.value = chip.dataset.starter;
        error = "";
        save();
        update();
        field.focus();
    }));

    form.addEventListener("submit", async e => {
        e.preventDefault();
        if (sending || offline() || !field.value.trim() || field.value.length > MAX) return;
        sending = true;
        error = "";
        update();
        const text = field.value;
        let reply;
        try {
            // A connection that drops mid-send never answers. The text and ID stay, so sending again stores it once.
            const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000));
            reply = await Promise.race([dotnet.invokeMethodAsync("SendFromComposer", text, id), timeout]);
        } catch {
            reply = { outcome: "offline" };
        }
        sending = false;
        switch (reply.outcome) {
            case "sent":
                write(key, null);
                id = newId();
                field.value = "";
                break;
            case "moved":
                write(key, null);
                location.replace(reply.url);
                return;
            case "signin":
                save();
                location.assign(reply.url);
                return;
            case "failed":
                // The message is shown with Retry. Its text stays saved with its ID until it is sent, so a reload
                // brings it back into the field and sending it then still stores it once.
                id = newId();
                field.value = "";
                break;
            case "offline":
                error = OFFLINE;
                break;
            default:
                error = reply.error || "Not sent. Please try again.";
                break;
        }
        update();
        if (reply.outcome !== "offline") field.focus();
    });

    form.chatConfirmed = sentId => {
        if (read(key)?.id === sentId && !field.value) write(key, null);
    };
    // After the page script has marked the page offline or back online (its listener runs first; this waits a tick).
    document.getElementById("components-reconnect-modal")
        ?.addEventListener("components-reconnect-state-changed", () => setTimeout(update));
    update();
}

/** After a retry succeeds: forget the saved draft if it was that message. */
export function confirmed(root, sentId) {
    root.querySelector("[data-chat-composer]")?.chatConfirmed?.(sentId);
}

/** Moves focus into the block dialog (F10). */
export function focus(root, selector) {
    root.querySelector(selector)?.focus();
}

// F02 BD17: the conversation's More menus (ThreadMenu.razor). The panel's menu is in the header on desktop; the static
// page's is in the phone's app bar, outside the panel. A press on a menu item closes the menu; Escape or a press
// elsewhere closes it too. The static menu's Block and Unblock are passed to the panel, which shows the one that applies.
const shown = el => el.getClientRects().length > 0;
let panel = null;
let bound = false;

const close = (menu, refocus) => {
    if (!menu.open) return;
    menu.open = false;
    if (refocus) menu.querySelector("summary")?.focus();
};

/**
 * Binds the menus once per page, then keeps the static app bar in step with the panel: Block or Unblock in its menu, and
 * its links to the other person's page (the name and the menu item), which an accountant loses while blocked (F17 CD09).
 */
export function menus(dotnet, blockedByMe, canBlock, peerLink) {
    panel = dotnet;
    document.querySelectorAll('[data-thread-menu="static"] [data-chat-action]').forEach(button => {
        button.hidden = !canBlock || (button.dataset.chatAction === "block") === blockedByMe;
        // F18: drawn disabled until the panel can take the press; now it can, unless the connection is down.
        if (document.documentElement.hasAttribute("data-offline")) button.dataset.offlineDisabled = "1";
        else button.disabled = false;
    });
    document.querySelectorAll('[data-thread-menu="static"] [data-peer-link]').forEach(link => { link.hidden = !peerLink; });
    document.querySelectorAll(".appbar a.title-link").forEach(title => {
        title.dataset.href ||= title.getAttribute("href") || "";
        if (peerLink && title.dataset.href) title.setAttribute("href", title.dataset.href);
        else title.removeAttribute("href");
    });
    if (bound) return;
    bound = true;

    document.addEventListener("click", e => {
        const open = document.querySelectorAll("[data-thread-menu][open]");
        const item = e.target.closest?.("[data-thread-menu] .thread-menu-list a, [data-thread-menu] .thread-menu-list button");
        open.forEach(menu => {
            if (item ? menu.contains(item) : !menu.contains(e.target)) close(menu, !!item && item.matches("button"));
        });
        const action = item?.closest('[data-thread-menu="static"]') && item.dataset.chatAction;
        if (action && panel) panel.invokeMethodAsync("FromMenu", action).catch(() => { });
    });
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape") return;
        const menu = e.target.closest?.("[data-thread-menu][open]");
        if (menu) close(menu, true);
    });
}

/** Back to the More button that opened the block dialog: the one on screen, in the header or the app bar. */
export function focusMenu() {
    [...document.querySelectorAll("[data-thread-menu] > summary")].find(shown)?.focus();
}

/** Shows the newest message. */
export function scrollToEnd(root) {
    const scroller = root.querySelector("[data-chat-scroll]");
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
}

// The Chats count in the rail and the phone tab bar (UnreadBadge), kept up to date while a chat page is open, as the
// prototype's is. The badge is a number with "unread" for screen readers. In the rail it sits on the icon (SiteRail).
export function unread(total) {
    document.querySelectorAll('.railnav a[href="/chats"], .tabbar a[href="/chats"]').forEach(link => {
        link.querySelector(".badge")?.remove();
        if (total <= 0) return;
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = total > 99 ? "99+" : String(total);
        const sr = document.createElement("span");
        sr.className = "sr-only";
        sr.textContent = " unread";
        badge.append(sr);
        (link.querySelector(".rail-ico") ?? link).append(badge);
    });
}
