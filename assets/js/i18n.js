/* ===========================================================================
 *  Language switcher - Tiruchengode Co-operative Bank
 *  ---------------------------------------------------------------------------
 *  English <-> Tamil, on the same pages. No build step, no page reload.
 *
 *  How it works
 *    The dictionary in assets/i18n/ta.js is keyed by the English text exactly
 *    as it appears on screen. Translation runs in two passes:
 *
 *      1. Text nodes  - the common case, e.g. <a>Deposit Rates</a>.
 *      2. Elements    - for text broken up by markup, e.g.
 *                       <h1>Affordable Loans <br />For Every Need</h1>, where
 *                       no single text node holds the whole phrase. A leading
 *                       icon (<i class="...">) is preserved.
 *
 *    The original English is kept in memory, so switching back is exact.
 *    A string with no dictionary entry is left in English rather than blanked,
 *    so the page can never break because a translation is missing. Translation
 *    can be extended at any time by adding lines to ta.js, with no HTML change.
 *
 *  Note: no inline script is used anywhere, because the site's Content
 *  Security Policy sets script-src 'self' with no unsafe-inline.
 * ======================================================================== */
(function () {
    "use strict";

    var KEY = "tcb-lang";
    var DICT = window.TCB_TA || {};
    var NAV = window.TCB_TA_NAV || {};   // shorter forms for the menu strip
    var NAV_SEL = ".main-menu .navigation > li > a";
    /* Hero headings carry a <br /> that splits them across two display lines.
       Tamil word order differs, so the break has to sit in a different place;
       these forms keep it. They are scoped to the banner because the same
       English text also appears as a single run in the footer. */
    var HERO = window.TCB_TA_HERO || {};
    var HERO_SEL = ".banner-carousel h1, .banner-section h1";
    var textNodes = [];      // [node, originalNodeValue]
    var elements = [];       // [el, originalInnerHTML, key]
    var attrs = [];          // [el, attrName, originalValue]
    var captured = false;
    var current = "en";

    var ATTRS = ["placeholder", "aria-label", "title", "alt"];
    var SKIP = /^(SCRIPT|STYLE|CODE|PRE|NOSCRIPT|TEXTAREA|SELECT)$/;
    /* Elements that may hold a translatable phrase split by markup. */
    var EL_SEL = "h1,h2,h3,h4,h5,h6,a,button,label,th,li,p,span";
    /* If one of these is inside, the element is a container, not a leaf. */
    var CONTAINER = "h1,h2,h3,h4,h5,h6,a,button,input,select,table,ul,ol,form,img";

    function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }

    function capture() {
        if (captured) return;
        captured = true;

        /* ---- pass 1: whole elements ------------------------------------
           This runs FIRST on purpose. A heading such as
               <h1>Attractive Deposits <br />Up to 8.00% p.a.*</h1>
           contains a text node ("Up to 8.00% p.a.*") that is itself a
           dictionary key. If text nodes were captured first, that fragment
           would win and the heading would end up half translated. Matching
           the longest unit first avoids that. */
        var claimed = [];
        var els = document.querySelectorAll(EL_SEL);
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (SKIP.test(el.nodeName)) continue;
            if (el.querySelector(CONTAINER)) continue;          // not a leaf
            var key = norm(el.textContent);
            if (key && (DICT[key] || NAV[key] || HERO[key])) {
                elements.push([el, el.innerHTML, key,
                               el.matches(NAV_SEL) ? "nav"
                             : el.matches(HERO_SEL) ? "hero" : ""]);
                claimed.push(el);
            }
        }

        function isClaimed(node) {
            for (var p = node.parentNode; p && p !== document.body; p = p.parentNode) {
                if (claimed.indexOf(p) !== -1) return true;
            }
            return false;
        }

        /* ---- pass 2: leftover text nodes -------------------------------
           Text sitting inside a container that also holds other elements,
           which pass 1 deliberately skipped. */
        var walker = document.createTreeWalker(
            document.body, NodeFilter.SHOW_TEXT, {
                acceptNode: function (n) {
                    if (!n.parentNode || SKIP.test(n.parentNode.nodeName)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return n.nodeValue.trim()
                        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
                }
            });
        var n;
        while ((n = walker.nextNode())) {
            if (DICT[n.nodeValue.trim()] && !isClaimed(n)) {
                textNodes.push([n, n.nodeValue]);
            }
        }

        /* ---- attributes -------------------------------------------------- */
        for (var a = 0; a < ATTRS.length; a++) {
            var name = ATTRS[a];
            var withAttr = document.querySelectorAll("[" + name + "]");
            for (var j = 0; j < withAttr.length; j++) {
                var v = withAttr[j].getAttribute(name);
                if (v && DICT[norm(v)]) attrs.push([withAttr[j], name, v]);
            }
        }
    }

    function apply(lang) {
        capture();
        var i, rec, ta = (lang === "ta");

        for (i = 0; i < textNodes.length; i++) {
            rec = textNodes[i];
            if (ta) {
                var k = rec[1].trim();
                rec[0].nodeValue = rec[1].replace(k, DICT[k]);   // keep spacing
            } else {
                rec[0].nodeValue = rec[1];
            }
        }

        for (i = 0; i < elements.length; i++) {
            rec = elements[i];
            if (ta) {
                /* keep a leading icon such as <i class="flaticon-..."></i> */
                var icon = "";
                var first = rec[0].firstElementChild;
                if (first && first.tagName === "I" && !first.textContent.trim()) {
                    icon = first.outerHTML;
                }
                var word = (rec[3] === "nav" && NAV[rec[2]]) ? NAV[rec[2]]
                         : (rec[3] === "hero" && HERO[rec[2]]) ? HERO[rec[2]]
                         : DICT[rec[2]];
                rec[0].innerHTML = icon + word;
            } else {
                rec[0].innerHTML = rec[1];
            }
        }

        for (i = 0; i < attrs.length; i++) {
            rec = attrs[i];
            rec[0].setAttribute(rec[1], ta ? DICT[norm(rec[2])] : rec[2]);
        }

        document.documentElement.setAttribute("lang", lang);
        current = lang;

        var labels = document.querySelectorAll(".lang-current");
        for (i = 0; i < labels.length; i++) {
            labels[i].textContent = ta ? "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd" : "Eng";
        }
        var opts = document.querySelectorAll("[data-lang-option]");
        for (i = 0; i < opts.length; i++) {
            opts[i].setAttribute("aria-current",
                opts[i].getAttribute("data-lang-option") === lang ? "true" : "false");
        }

        try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }

        /* The calculators write their own labels and units on every keystroke,
           which would overwrite a translation. They listen for this instead of
           being re-translated, so their output is built in the right language
           to begin with. */
        try {
            document.dispatchEvent(new CustomEvent("tcb:langchange",
                { detail: { lang: lang } }));
        } catch (e) { /* very old browser: labels stay in English */ }
    }

    function init() {
        var saved = "en";
        try { saved = localStorage.getItem(KEY) || "en"; } catch (e) { }
        apply(saved === "ta" ? "ta" : "en");

        document.addEventListener("click", function (ev) {
            var t = ev.target;
            while (t && t.nodeType !== 1) t = t.parentNode;
            var el = t && t.closest ? t.closest("[data-lang-option]") : null;
            if (!el) return;
            ev.preventDefault();
            var lang = el.getAttribute("data-lang-option");
            if (lang !== current) apply(lang);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    /* Exposed so other scripts (the calculators) can re-apply after they
       rewrite part of the page. */
    window.TCBLang = {
        get: function () { return current; },
        set: apply,
        refresh: function () {
            captured = false; textNodes = []; elements = []; attrs = [];
            apply(current);
        }
    };
})();
