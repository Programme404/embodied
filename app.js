/* Embodied Intelligence — Literature Update
   Vanilla JS, no build step, no network requests.
   Controls: arrows / Page keys / Space, Home / End, wheel, swipe,
   T (contents), F (fullscreen), click a video to pause / resume. */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var deck = document.getElementById("deck");
  var topbar = document.getElementById("topbar");
  var stage = document.getElementById("stage");
  var stageShell = document.getElementById("stage-shell");
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var total = slides.length;

  var tocDialog = document.getElementById("toc-dialog");
  var tocToggle = document.getElementById("toc-toggle");
  var tocClose = document.getElementById("toc-close");
  var tocList = document.getElementById("toc-list");
  var tocCount = document.getElementById("toc-count");

  var prevBtn = document.getElementById("prev-btn");
  var nextBtn = document.getElementById("next-btn");
  var fullscreenBtn = document.getElementById("fullscreen-toggle");
  var fullscreenLabel = document.getElementById("fullscreen-label");

  var counterCurrent = document.getElementById("counter-current");
  var counterTotal = document.getElementById("counter-total");
  var sectionDot = document.getElementById("section-dot");
  var sectionLabel = document.getElementById("section-label");
  var progress = document.getElementById("progress");
  var progressFill = document.getElementById("progress-fill");
  var liveRegion = document.getElementById("live-region");
  var toast = document.getElementById("toast");

  var current = -1;
  var toastTimer = 0;
  var lastFocused = null;
  var wheelAccum = 0;
  var wheelDir = 0;
  var wheelResetTimer = 0;
  var wheelLockUntil = 0;
  var touchStart = null;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  function clampIndex(index) {
    return Math.max(0, Math.min(total - 1, index));
  }

  function pad2(number) {
    return number < 10 ? "0" + number : String(number);
  }

  function slideTitle(slide) {
    return slide.getAttribute("data-title") || ("Slide " + slide.getAttribute("data-slide"));
  }

  function slideLabel(slide, index) {
    return "Slide " + (index + 1) + " of " + total + ": " + slideTitle(slide);
  }

  function slideAccent(slide) {
    var accent = window.getComputedStyle(slide).getPropertyValue("--accent");
    return accent && accent.trim() ? accent.trim() : "#0e7b74";
  }

  function slideAccentRgb(slide) {
    var rgb = window.getComputedStyle(slide).getPropertyValue("--accent-rgb");
    return rgb && rgb.trim() ? rgb.trim() : "14, 123, 116";
  }

  /* ------------------------------------------------------------------------
     Fixed 1920 × 1080 stage scaled to fit the viewport
     ------------------------------------------------------------------------ */

  function fitStage() {
    if (!stage || !stageShell) {
      return;
    }
    var vw = window.innerWidth || 1920;
    var vh = window.innerHeight || 1080;
    var topbarH = topbar ? topbar.getBoundingClientRect().height : 68;
    var pad = vw < 700 ? 8 : vw < 1200 ? 14 : 24;
    var availW = Math.max(240, vw - pad * 2);
    var availH = Math.max(160, vh - topbarH - pad * 2);
    var scale = Math.min(availW / 1920, availH / 1080);

    stage.style.transform = "scale(" + scale + ")";
    stageShell.style.width = Math.round(1920 * scale) + "px";
    stageShell.style.height = Math.round(1080 * scale) + "px";
    stageShell.style.borderRadius = Math.round(Math.max(6, Math.min(18, 18 * scale * 1.45))) + "px";
  }

  /* ------------------------------------------------------------------------
     Hash routes: #/1 … #/N, refresh-safe and history-aware
     ------------------------------------------------------------------------ */

  function parseHash() {
    var match = window.location.hash.match(/^#\/(\d+)\/?$/);
    if (!match) {
      return { valid: false, index: 0 };
    }
    var number = parseInt(match[1], 10);
    if (!isFinite(number) || number < 1 || number > total) {
      return { valid: false, index: 0 };
    }
    return { valid: true, index: number - 1 };
  }

  function hashFor(index) {
    return "#/" + (index + 1);
  }

  function writeHash(index, replace) {
    var target = hashFor(index);
    if (window.location.hash === target) {
      return;
    }
    try {
      if (replace) {
        window.history.replaceState(null, "", target);
      } else {
        window.history.pushState(null, "", target);
      }
    } catch (error) {
      if (replace) {
        window.location.replace(target);
      } else {
        window.location.hash = target;
      }
    }
  }

  function syncFromLocation() {
    var parsed = parseHash();
    if (!parsed.valid) {
      writeHash(0, true);
      if (current !== 0) {
        showSlide(0, { fromLocation: true });
      }
      return;
    }
    if (parsed.index === current) {
      return;
    }
    showSlide(parsed.index, { fromLocation: true });
  }

  /* ------------------------------------------------------------------------
     Contents panel
     ------------------------------------------------------------------------ */

  function buildContents() {
    var fragment = document.createDocumentFragment();
    var lastGroup = null;
    slides.forEach(function (slide, index) {
      var group = slide.getAttribute("data-group") || "";
      if (group !== lastGroup) {
        var groupLabel = document.createElement("div");
        groupLabel.className = "toc-group-label";
        groupLabel.textContent = group;
        fragment.appendChild(groupLabel);
        lastGroup = group;
      }

      var button = document.createElement("button");
      button.type = "button";
      button.className = "toc-item";
      button.setAttribute("data-index", String(index));
      button.setAttribute("aria-label", "Go to slide " + (index + 1) + ": " + slideTitle(slide));

      var number = document.createElement("span");
      number.className = "toc-num";
      number.textContent = pad2(index + 1);
      number.setAttribute("aria-hidden", "true");

      var title = document.createElement("span");
      title.className = "toc-item-title";
      title.textContent = slideTitle(slide);

      var time = document.createElement("span");
      time.className = "toc-time";
      time.textContent = slide.getAttribute("data-time") || "";
      time.setAttribute("aria-hidden", "true");

      button.appendChild(number);
      button.appendChild(title);
      button.appendChild(time);
      button.addEventListener("click", function () {
        var target = parseInt(button.getAttribute("data-index"), 10);
        closeContents(false);
        goTo(target);
      });
      fragment.appendChild(button);
    });
    tocList.appendChild(fragment);
    if (tocCount) {
      tocCount.textContent = String(total);
    }
  }

  function updateContentsCurrent(index) {
    var items = tocList.querySelectorAll(".toc-item");
    for (var i = 0; i < items.length; i += 1) {
      if (i === index) {
        items[i].setAttribute("aria-current", "page");
      } else {
        items[i].removeAttribute("aria-current");
      }
    }
  }

  function openContents() {
    if (!tocDialog || tocDialog.open) {
      return;
    }
    var opener = document.activeElement;
    lastFocused = opener && opener !== document.body ? opener : tocToggle;
    tocToggle.setAttribute("aria-expanded", "true");
    if (typeof tocDialog.showModal === "function") {
      tocDialog.showModal();
    } else {
      tocDialog.setAttribute("open", "");
    }
    var activeItem = tocList.querySelector('.toc-item[aria-current="page"]') || tocList.querySelector(".toc-item");
    if (activeItem) {
      activeItem.focus();
      activeItem.scrollIntoView({ block: "center" });
    }
  }

  function closeContents(restoreFocus) {
    if (!tocDialog || !tocDialog.open) {
      return;
    }
    if (typeof tocDialog.close === "function") {
      tocDialog.close();
    } else {
      tocDialog.removeAttribute("open");
    }
    tocToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus !== false) {
      var focusTarget = lastFocused && document.contains(lastFocused) ? lastFocused : tocToggle;
      focusTarget.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Videos: only the active slide plays; clicking toggles pause/play
     ------------------------------------------------------------------------ */

  function pauseVideosIn(slide) {
    if (!slide) {
      return;
    }
    slide.querySelectorAll("video").forEach(function (video) {
      try {
        video.pause();
      } catch (error) {
        /* no-op */
      }
      video.removeAttribute("autoplay");
      video.preload = "none";
    });
  }

  function playActiveVideos() {
    var active = slides[current];
    if (!active) {
      return;
    }
    active.querySelectorAll("video").forEach(function (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("muted", "");
      video.setAttribute("loop", "");
      video.setAttribute("playsinline", "");
      video.preload = "auto";
      try {
        if (reducedMotion && reducedMotion.matches) {
          video.pause();
          video.currentTime = 0;
          return;
        }
        if (video.readyState >= 1) {
          video.currentTime = 0;
        } else {
          video.addEventListener(
            "loadedmetadata",
            function resetTime() {
              try {
                video.currentTime = 0;
              } catch (error) {
                /* no-op */
              }
            },
            { once: true }
          );
        }
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {
            /* Autoplay may be blocked; poster remains and click still works. */
          });
        }
      } catch (error) {
        /* no-op */
      }
    });
  }

  function wireVideoToggle() {
    slides.forEach(function (slide) {
      slide.querySelectorAll("video").forEach(function (video) {
        if (video.hasAttribute("controls")) {
          return;
        }
        video.addEventListener("click", function () {
          if (video.paused) {
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
              promise.catch(function () {});
            }
          } else {
            video.pause();
          }
        });
      });
    });
  }

  /* Demo galleries: one native-control player per slide + local clip buttons. */
  function initVideoGalleries() {
    var galleries = document.querySelectorAll(".video-gallery");
    Array.prototype.forEach.call(galleries, function (gallery) {
      var video = gallery.querySelector("video.gallery-main");
      var buttons = Array.prototype.slice.call(gallery.querySelectorAll(".clip-btn"));
      if (!video || !buttons.length) {
        return;
      }

      function selectClip(button, shouldPlay) {
        buttons.forEach(function (item) {
          item.setAttribute("aria-pressed", item === button ? "true" : "false");
        });
        var src = button.getAttribute("data-src");
        if (src && video.getAttribute("src") !== src) {
          try {
            video.pause();
          } catch (error) {
            /* no-op */
          }
          video.setAttribute("src", src);
          var poster = button.getAttribute("data-poster");
          if (poster) {
            video.setAttribute("poster", poster);
          }
          video.setAttribute("aria-label", button.getAttribute("data-label") || button.textContent.trim());
          video.load();
          var titleEl = gallery.querySelector("[data-gallery-caption]");
          if (titleEl) {
            titleEl.textContent = button.getAttribute("data-caption") || "";
          }
          var metaEl = gallery.querySelector("[data-gallery-meta]");
          if (metaEl) {
            metaEl.textContent = button.getAttribute("data-meta") || "";
          }
        } else if (src) {
          try {
            video.currentTime = 0;
          } catch (error) {
            /* metadata may not be loaded yet */
          }
        }
        if (shouldPlay) {
          video.muted = true;
          video.playsInline = true;
          if (reducedMotion && reducedMotion.matches) {
            return;
          }
          try {
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
              promise.catch(function () {});
            }
          } catch (error) {
            /* Native controls remain available. */
          }
        }
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          selectClip(button, true);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Slide transitions and chrome
     ------------------------------------------------------------------------ */

  function showSlide(index, options) {
    options = options || {};
    var next = clampIndex(index);
    var previous = current;
    if (next === current) {
      return;
    }

    var direction = previous < 0 ? "forward" : next > previous ? "forward" : "backward";
    stage.setAttribute("data-dir", direction);

    slides.forEach(function (slide, slideIndex) {
      if (slideIndex === next) {
        return;
      }
      slide.classList.remove("is-active");
      slide.setAttribute("aria-hidden", "true");
      slide.setAttribute("inert", "");
      pauseVideosIn(slide);
    });

    var active = slides[next];
    active.classList.add("is-active");
    active.removeAttribute("aria-hidden");
    active.removeAttribute("inert");
    current = next;

    counterCurrent.textContent = pad2(next + 1);
    prevBtn.disabled = next === 0;
    nextBtn.disabled = next === total - 1;
    progress.setAttribute("aria-valuenow", String(next + 1));
    progressFill.style.width = ((next + 1) / total) * 100 + "%";

    var accent = slideAccent(active);
    var accentRgb = slideAccentRgb(active);
    sectionDot.style.background = accent;
    sectionDot.style.boxShadow = "0 0 0 5px rgba(" + accentRgb + ", 0.13)";
    progressFill.style.background = accent;
    sectionLabel.textContent = (active.getAttribute("data-group") || "") + "  ·  " + slideTitle(active);
    active.setAttribute("aria-label", slideLabel(active, next));

    updateContentsCurrent(next);
    liveRegion.textContent = "Slide " + (next + 1) + " of " + total + ": " + slideTitle(active);
    playActiveVideos();

    if (!options.fromLocation) {
      writeHash(next, false);
    }
  }

  function goTo(index, replace) {
    var target = clampIndex(index);
    if (target === current) {
      return;
    }
    showSlide(target);
    if (replace) {
      writeHash(target, true);
    }
  }

  function step(delta) {
    goTo(current + delta);
  }

  function showToast(message) {
    if (!toast) {
      return;
    }
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      var request = deck.requestFullscreen || deck.webkitRequestFullscreen;
      if (!request) {
        showToast("Fullscreen is not supported; press F11.");
        return;
      }
      try {
        var result = request.call(deck);
        if (result && typeof result.catch === "function") {
          result.catch(function () {
            showToast("Fullscreen was blocked; press F11.");
          });
        }
      } catch (error) {
        showToast("Could not enter fullscreen; press F11.");
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function syncFullscreenState() {
    var isFull = Boolean(document.fullscreenElement);
    fullscreenBtn.setAttribute("aria-pressed", isFull ? "true" : "false");
    fullscreenBtn.setAttribute("aria-label", isFull ? "Exit fullscreen (F)" : "Enter fullscreen (F)");
    if (fullscreenLabel) {
      fullscreenLabel.textContent = isFull ? "Exit fullscreen" : "Fullscreen";
    }
  }

  /* ------------------------------------------------------------------------
     Input: keyboard, wheel and touch
     ------------------------------------------------------------------------ */

  function onKeyDown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    var key = event.key;
    var lower = key && key.length === 1 ? key.toLowerCase() : key;
    var isDialogOpen = tocDialog && tocDialog.open;

    if (lower === "t") {
      event.preventDefault();
      if (isDialogOpen) {
        closeContents(true);
      } else {
        openContents();
      }
      return;
    }
    if (lower === "f") {
      event.preventDefault();
      toggleFullscreen();
      return;
    }
    if (isDialogOpen) {
      return;
    }

    var target = event.target;
    var isControl = target && target.closest && target.closest("a, button, input, textarea, select, video");
    if (isControl && (key === " " || key === "Enter")) {
      return;
    }

    if (key === "ArrowRight" || key === "ArrowDown" || key === "PageDown" || key === " ") {
      if (key === " " && event.shiftKey) {
        event.preventDefault();
        step(-1);
      } else {
        event.preventDefault();
        step(1);
      }
    } else if (key === "ArrowLeft" || key === "ArrowUp" || key === "PageUp" || (key === " " && event.shiftKey)) {
      event.preventDefault();
      step(-1);
    } else if (key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (key === "End") {
      event.preventDefault();
      goTo(total - 1);
    }
  }

  function onWheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (tocDialog && tocDialog.open) {
      return;
    }
    if (Math.abs(event.deltaY) < Math.abs(event.deltaX) * 0.6) {
      return;
    }
    event.preventDefault();
    var now = Date.now();
    if (now < wheelLockUntil) {
      return;
    }
    var dy = event.deltaY;
    var dir = dy > 0 ? 1 : -1;
    if (dir !== wheelDir) {
      wheelDir = dir;
      wheelAccum = 0;
      window.clearTimeout(wheelResetTimer);
    }
    wheelAccum += dy;
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(function () {
      wheelAccum = 0;
      wheelDir = 0;
    }, 480);
    if (Math.abs(wheelAccum) >= 88) {
      wheelAccum = 0;
      wheelDir = 0;
      wheelLockUntil = now + 720;
      step(dir);
    }
  }

  function onTouchStart(event) {
    if (event.touches.length !== 1) {
      touchStart = null;
      return;
    }
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY, time: Date.now() };
  }

  function onTouchEnd(event) {
    if (!touchStart || !event.changedTouches || event.changedTouches.length !== 1) {
      touchStart = null;
      return;
    }
    var touch = event.changedTouches[0];
    var dx = touch.clientX - touchStart.x;
    var dy = touch.clientY - touchStart.y;
    var dt = Date.now() - touchStart.time;
    touchStart = null;
    if (dt > 900 || Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy) * 1.25) {
      return;
    }
    step(dx < 0 ? 1 : -1);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  buildContents();
  slides.forEach(function (slide) {
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
  });
  counterTotal.textContent = String(total);
  progress.setAttribute("aria-valuemax", String(total));
  initVideoGalleries();
  wireVideoToggle();
  fitStage();

  prevBtn.addEventListener("click", function () {
    step(-1);
  });
  nextBtn.addEventListener("click", function () {
    step(1);
  });
  tocToggle.addEventListener("click", openContents);
  tocClose.addEventListener("click", function () {
    closeContents(true);
  });
  fullscreenBtn.addEventListener("click", toggleFullscreen);
  tocDialog.addEventListener("click", function (event) {
    if (event.target === tocDialog) {
      closeContents(true);
    }
  });
  tocDialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeContents(true);
  });
  tocDialog.addEventListener("close", function () {
    tocToggle.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("fullscreenchange", syncFullscreenState);
  document.addEventListener("webkitfullscreenchange", syncFullscreenState);
  document.addEventListener("keydown", onKeyDown);
  window.addEventListener("wheel", onWheel, { passive: false });
  deck.addEventListener("touchstart", onTouchStart, { passive: true });
  deck.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);
  window.addEventListener("resize", fitStage);
  if (window.visualViewport && window.visualViewport.addEventListener) {
    window.visualViewport.addEventListener("resize", fitStage);
  }

  syncFullscreenState();
  syncFromLocation();
  if (current < 0) {
    showSlide(0, { fromLocation: true });
  }
  window.setTimeout(fitStage, 120);
})();
