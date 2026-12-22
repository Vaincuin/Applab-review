(function () {
    const CONSENT_KEY = "applab-cookie-consent";
    let toastContainer = null;
    let cookieBanner = null;

    function safeGetStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function safeSetStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {}
    }

    function injectStyles() {
        if (document.getElementById("applab-ui-styles")) return;
        const style = document.createElement("style");
        style.id = "applab-ui-styles";
        style.textContent = [
            "#applabToastContainer {",
            "  position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 2100;",
            "  display: flex; flex-direction: column; gap: 0.6rem; max-width: min(360px, calc(100vw - 2rem));",
            "  pointer-events: none; transition: bottom 0.25s ease;",
            "}",
            "#applabToastContainer.has-cookie-banner { bottom: 6.25rem; }",
            ".applab-toast {",
            "  pointer-events: auto; cursor: pointer;",
            "  background: #14171a; color: #f3f4f6;",
            "  border: 1px solid rgba(255, 255, 255, 0.14);",
            "  border-left: 4px solid var(--lab-green, #00EFBC);",
            "  border-radius: 8px; padding: 0.8rem 1rem;",
            "  font-family: inherit; font-size: 0.92rem; line-height: 1.35;",
            "  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);",
            "  opacity: 0; transform: translateY(10px);",
            "  transition: opacity 0.22s ease, transform 0.22s ease;",
            "}",
            ".applab-toast.is-visible { opacity: 1; transform: translateY(0); }",
            ".applab-toast.toast-warning { border-left-color: #f59e0b; }",
            ".applab-toast.toast-info { border-left-color: #38bdf8; }",
            "#applabCookieBanner {",
            "  position: fixed; left: 0; right: 0; bottom: 0; z-index: 1500;",
            "  background: #14171a; color: #e5e7eb;",
            "  border-top: 2px solid var(--lab-green, #00EFBC);",
            "  box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.32);",
            "  padding: 0.95rem 1.25rem;",
            "  transform: translateY(0); opacity: 1;",
            "  transition: transform 0.25s ease, opacity 0.25s ease;",
            "}",
            "#applabCookieBanner.is-hidden { transform: translateY(100%); opacity: 0; pointer-events: none; }",
            ".applab-cookie-inner {",
            "  max-width: 1180px; margin: 0 auto;",
            "  display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;",
            "}",
            ".applab-cookie-text { margin: 0; font-size: 0.9rem; line-height: 1.45; flex: 1 1 320px; }",
            ".applab-cookie-text a { color: var(--lab-green, #00EFBC); text-decoration: underline; }",
            ".applab-cookie-actions { display: flex; gap: 0.6rem; flex-wrap: wrap; }",
            ".applab-cookie-btn {",
            "  font-family: inherit; font-size: 0.88rem; font-weight: 600; cursor: pointer;",
            "  padding: 0.5rem 1rem; border-radius: 6px; transition: opacity 0.2s ease, transform 0.15s ease;",
            "}",
            ".applab-cookie-btn:hover { opacity: 0.92; transform: translateY(-1px); }",
            ".applab-cookie-accept { background: var(--lab-green, #00EFBC); color: #111417; border: 1px solid var(--lab-green, #00EFBC); }",
            ".applab-cookie-essential { background: transparent; color: #e5e7eb; border: 1px solid rgba(255, 255, 255, 0.32); }",
            "a[href^=\"mailto:\"] { cursor: pointer; }",
            "@media (max-width: 640px) {",
            "  #applabToastContainer { left: 1rem; right: 1rem; max-width: none; }",
            "  #applabToastContainer.has-cookie-banner { bottom: 9.25rem; }",
            "}",
            "@media print {",
            "  #applabToastContainer, #applabCookieBanner { display: none !important; }",
            "}"
        ].join("\n");
        document.head.appendChild(style);
    }

    function ensureToastContainer() {
        if (!toastContainer) {
            toastContainer = document.createElement("div");
            toastContainer.id = "applabToastContainer";
            toastContainer.setAttribute("role", "status");
            toastContainer.setAttribute("aria-live", "polite");
            toastContainer.setAttribute("aria-atomic", "true");
            document.body.appendChild(toastContainer);
        }
        return toastContainer;
    }

    function showToast(message, type) {
        if (!message) return;
        injectStyles();
        const container = ensureToastContainer();
        if (cookieBanner && !cookieBanner.classList.contains("is-hidden")) {
            container.classList.add("has-cookie-banner");
        } else {
            container.classList.remove("has-cookie-banner");
        }

        const toast = document.createElement("div");
        toast.className = "applab-toast toast-" + (type || "success");
        toast.textContent = message;
        toast.setAttribute("title", "Click to dismiss");
        container.appendChild(toast);

        requestAnimationFrame(function () {
            toast.classList.add("is-visible");
        });

        let removed = false;
        function removeToast() {
            if (removed) return;
            removed = true;
            toast.classList.remove("is-visible");
            setTimeout(function () {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 250);
        }

        const timer = setTimeout(removeToast, 3400);
        toast.addEventListener("click", function () {
            clearTimeout(timer);
            removeToast();
        });
    }

    window.showAppLabToast = showToast;

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () {
                return true;
            }).catch(function () {
                return fallbackCopy(text);
            });
        }
        return Promise.resolve(fallbackCopy(text));
    }

    function fallbackCopy(text) {
        try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.left = "-9999px";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            return ok;
        } catch (e) {
            return false;
        }
    }

    window.copyAppLabText = copyText;

    function initMailtoCopy() {
        document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
            if (!link.getAttribute("title")) {
                link.setAttribute("title", "Click to copy email address");
            }
        });

        document.addEventListener("click", function (e) {
            const link = e.target.closest('a[href^="mailto:"]');
            if (!link) return;
            const rawHref = link.getAttribute("href") || "";
            let email = rawHref.replace(/^mailto:/i, "").split("?")[0].trim();
            try {
                email = decodeURIComponent(email);
            } catch (err) {}
            if (!email) return;

            e.preventDefault();
            copyText(email).then(function (ok) {
                if (ok) {
                    showToast("Email copied: " + email, "success");
                } else {
                    showToast("Copy manually: " + email, "info");
                }
            });
        });
    }

    function initCookieBanner() {
        if (safeGetStorage(CONSENT_KEY)) return;

        cookieBanner = document.createElement("div");
        cookieBanner.id = "applabCookieBanner";
        cookieBanner.setAttribute("role", "region");
        cookieBanner.setAttribute("aria-label", "Privacy and browser storage preferences");

        const inner = document.createElement("div");
        inner.className = "applab-cookie-inner";

        const text = document.createElement("p");
        text.className = "applab-cookie-text";
        text.appendChild(document.createTextNode("We use browser storage (localStorage) to save your theme preference, course progress, and certificate data—no invasive tracking. See our "));
        const privacyLink = document.createElement("a");
        privacyLink.href = "privacy.html";
        privacyLink.textContent = "Privacy Policy";
        text.appendChild(privacyLink);
        text.appendChild(document.createTextNode("."));

        const actions = document.createElement("div");
        actions.className = "applab-cookie-actions";

        const essentialBtn = document.createElement("button");
        essentialBtn.type = "button";
        essentialBtn.className = "applab-cookie-btn applab-cookie-essential";
        essentialBtn.textContent = "Essential only";

        const acceptBtn = document.createElement("button");
        acceptBtn.type = "button";
        acceptBtn.className = "applab-cookie-btn applab-cookie-accept";
        acceptBtn.textContent = "Accept";

        function saveChoice(choice, msg) {
            safeSetStorage(CONSENT_KEY, JSON.stringify({
                choice: choice,
                timestamp: new Date().toISOString()
            }));
            cookieBanner.classList.add("is-hidden");
            if (toastContainer) toastContainer.classList.remove("has-cookie-banner");
            setTimeout(function () {
                if (cookieBanner && cookieBanner.parentNode) {
                    cookieBanner.parentNode.removeChild(cookieBanner);
                }
                cookieBanner = null;
            }, 260);
            showToast(msg, "info");
        }

        essentialBtn.addEventListener("click", function () {
            saveChoice("essential", "Privacy preference saved: Essential storage only.");
        });
        acceptBtn.addEventListener("click", function () {
            saveChoice("all", "Privacy preference saved: Accepted.");
        });

        actions.appendChild(essentialBtn);
        actions.appendChild(acceptBtn);
        inner.appendChild(text);
        inner.appendChild(actions);
        cookieBanner.appendChild(inner);
        document.body.appendChild(cookieBanner);

        if (toastContainer) toastContainer.classList.add("has-cookie-banner");
    }

    function init() {
        injectStyles();
        initMailtoCopy();
        initCookieBanner();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
// KONIEC PLIKU SITE-UI.JS
