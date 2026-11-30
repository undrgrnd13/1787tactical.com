(function () {
  "use strict";

  var ICON_CLOSE = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>';
  var ICON_PREV = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>';
  var ICON_NEXT = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>';

  var lb, img, caption, closeBtn, prevBtn, nextBtn;
  var slug = "";
  var name = "";
  var count = 0;
  var index = 0;
  var lastFocus = null;
  var touchX = 0;
  var touchY = 0;
  var touching = false;

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function srcFor(i) {
    return "images/inventory/gallery/" + slug + "/" + pad(i) + ".jpg";
  }

  function altFor(i) {
    return name + ", photo " + i + " of " + count;
  }

  function preload(i) {
    if (i < 1 || i > count) return;
    var pre = new Image();
    pre.src = srcFor(i);
  }

  function show(i) {
    if (count < 1) return;
    index = ((i - 1 + count) % count) + 1;
    img.src = srcFor(index);
    img.alt = altFor(index);
    caption.innerHTML = '<span class="inv-lb-index">' + index + " / " + count + "</span> · " + escapeHtml(name);
    lb.setAttribute("aria-label", altFor(index));
    preload(index === count ? 1 : index + 1);
    preload(index === 1 ? count : index - 1);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openFrom(btn) {
    slug = btn.getAttribute("data-gallery") || "";
    name = btn.getAttribute("data-name") || "";
    count = parseInt(btn.getAttribute("data-count"), 10) || 0;
    if (!slug || count < 1) return;
    lastFocus = btn;
    lb.hidden = false;
    document.body.classList.add("inv-lb-open");
    show(1);
    closeBtn.focus();
  }

  function close() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("inv-lb-open");
    img.removeAttribute("src");
    img.alt = "";
    slug = "";
    count = 0;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function isOpen() {
    return lb && !lb.hidden;
  }

  function buildLightbox() {
    lb = document.createElement("div");
    lb.id = "inventoryLightbox";
    lb.className = "inv-lb";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo gallery");

    closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "inv-lb-btn inv-lb-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = ICON_CLOSE;

    prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "inv-lb-btn inv-lb-prev";
    prevBtn.setAttribute("aria-label", "Previous photo");
    prevBtn.innerHTML = ICON_PREV;

    nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "inv-lb-btn inv-lb-next";
    nextBtn.setAttribute("aria-label", "Next photo");
    nextBtn.innerHTML = ICON_NEXT;

    var stage = document.createElement("figure");
    stage.className = "inv-lb-stage";

    img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";

    caption = document.createElement("figcaption");
    caption.className = "inv-lb-caption";
    caption.setAttribute("aria-live", "polite");

    stage.appendChild(img);
    stage.appendChild(caption);
    lb.appendChild(closeBtn);
    lb.appendChild(prevBtn);
    lb.appendChild(nextBtn);
    lb.appendChild(stage);
    document.body.appendChild(lb);

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () { show(index - 1); });
    nextBtn.addEventListener("click", function () { show(index + 1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) close();
    });

    stage.addEventListener("touchstart", function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      touching = true;
      touchX = e.changedTouches[0].clientX;
      touchY = e.changedTouches[0].clientY;
    }, { passive: true });

    stage.addEventListener("touchend", function (e) {
      if (!touching || !e.changedTouches || !e.changedTouches[0]) return;
      touching = false;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) show(index + 1);
        else show(index - 1);
      }
    }, { passive: true });
  }

  function onKey(e) {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      show(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      show(index + 1);
    } else if (e.key === "Tab") {
      var focusable = [closeBtn, prevBtn, nextBtn];
      var i = focusable.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (i <= 0) { e.preventDefault(); focusable[focusable.length - 1].focus(); }
      } else if (i === focusable.length - 1 || i === -1) {
        e.preventDefault();
        focusable[0].focus();
      }
    }
  }

  function init() {
    var triggers = document.querySelectorAll("[data-gallery]");
    if (!triggers.length) return;
    buildLightbox();
    document.addEventListener("keydown", onKey);
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () { openFrom(btn); });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
