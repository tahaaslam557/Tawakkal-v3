"use strict";

// Videos page. The list is VIDEOS in data.js. Sound is always off: see keepMuted() in shop.js.
(() => {
  const grid = document.querySelector("#video-grid");
  const filterBar = document.querySelector("#video-filters");
  const viewer = document.querySelector("#video-viewer");
  const viewerBox = document.querySelector("#viewer-box");
  const smallScreen = matchMedia("(max-width: 62rem), (pointer: coarse)");
  const videoFile = (video) => "assets/videos/" + video.file + ".mp4";
  const posterFile = (video) => "assets/videos/" + video.file + "-poster.jpg";
  const PAUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>';
  const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg>';

  // A muted video with our own play button and progress bar. "needs-play" shows the large play button.
  function createPlayer(label) {
    const box = document.createElement("div");
    box.className = "video-box";
    const video = document.createElement("video");
    video.setAttribute("muted", "");
    video.playsInline = true;
    video.loop = true;
    video.preload = "none";
    video.tabIndex = -1;
    video.disableRemotePlayback = true;
    video.setAttribute("aria-hidden", "true");
    keepMuted(video);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "video-play";
    const progress = document.createElement("div");
    progress.className = "video-progress";
    const bar = document.createElement("span");
    progress.append(bar);
    box.append(video, toggle, progress);

    function showState() {
      const playing = !video.paused;
      if (playing) box.classList.remove("needs-play");
      toggle.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
      toggle.setAttribute("aria-label", (playing ? "Pause " : "Play ") + label());
    }
    let frame = 0;
    function drawProgress() {
      bar.style.transform = `scaleX(${video.duration ? video.currentTime / video.duration : 0})`;
      frame = video.paused ? 0 : requestAnimationFrame(drawProgress);
    }
    video.addEventListener("play", () => {
      showState();
      if (!frame) drawProgress();
    });
    video.addEventListener("pause", showState);
    video.addEventListener("emptied", () => {
      if (!frame) drawProgress();
      showState();
    });

    return {
      box,
      video,
      toggle,
      showState,
      // Browsers may refuse to autoplay; the large play button then appears on the poster.
      play() {
        playMuted(video).catch((error) => {
          if (error.name !== "AbortError") box.classList.add("needs-play");
        });
      },
    };
  }

  // visible: how much of the video is on screen, 0 when too little to play.
  // choice: "play" or "pause" once someone has used the button; cleared when the card leaves the screen.
  const cards = VIDEOS.map((item) => {
    const card = document.createElement("article");
    card.className = "video-card";
    const player = createPlayer(() => item.title);
    player.showState();
    const open = document.createElement("button");
    open.type = "button";
    open.className = "video-open";
    open.setAttribute("aria-label", "Open larger: " + item.title);
    player.video.after(open);
    const product = products.get(item.product);
    const caption = document.createElement("div");
    caption.className = "video-caption";
    caption.innerHTML = `<h2>${escapeHtml(item.title)}</h2><a href="${productUrl(product.id)}" aria-label="Shop this: ${escapeHtml(product.name)}">Shop this <span aria-hidden="true">→</span></a>`;
    card.append(player.box, caption);
    grid.append(card);

    const entry = { item, card, player, visible: 0, choice: null };
    open.addEventListener("click", () => openViewer(entry));
    player.toggle.addEventListener("click", () => {
      entry.choice = player.video.paused ? "play" : "pause";
      updatePlayback();
    });
    return entry;
  });

  watchFloat();

  function updatePlayback() {
    const limit = smallScreen.matches ? 2 : Infinity;
    const wanted = viewer.open || document.hidden ? [] : cards
      .filter((entry) => entry.visible && (entry.choice === "play" || (!entry.choice && !motionPreference.matches)))
      .sort((a, b) => (b.choice === "play") - (a.choice === "play") || b.visible - a.visible)
      .slice(0, limit);
    for (const entry of cards) {
      const { video } = entry.player;
      if (!wanted.includes(entry)) video.pause();
      else if (video.paused) {
        if (!video.hasAttribute("src")) video.src = videoFile(entry.item);
        entry.player.play();
      }
    }
  }

  // Posters load a little ahead of the screen. Video files are fetched only when about to play,
  // and released again once the card is far away.
  const nearObserver = new IntersectionObserver((changes) => {
    for (const { target, isIntersecting } of changes) {
      const { item, player: { video } } = cards.find(({ card }) => card === target);
      if (isIntersecting) {
        if (!video.poster) video.poster = posterFile(item);
      } else if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }
  }, { rootMargin: "500px 0px" });

  const playObserver = new IntersectionObserver((changes) => {
    for (const { target, intersectionRatio, intersectionRect, rootBounds } of changes) {
      const entry = cards.find(({ player }) => player.box === target);
      // On short screens a video can never be 60% visible, so filling most of the screen counts too.
      const fills = rootBounds && intersectionRect.height >= rootBounds.height * .8;
      entry.visible = intersectionRatio >= .6 || fills ? intersectionRatio : 0;
      if (!intersectionRatio) {
        entry.choice = null;
        target.classList.toggle("needs-play", motionPreference.matches);
      }
    }
    updatePlayback();
  }, { threshold: [0, .2, .4, .5, .6, .7, .8, .9, 1] });

  for (const { card, player } of cards) {
    player.box.classList.toggle("needs-play", motionPreference.matches);
    nearObserver.observe(card);
    playObserver.observe(player.box);
  }
  document.addEventListener("visibilitychange", updatePlayback);
  smallScreen.addEventListener("change", updatePlayback);
  motionPreference.addEventListener("change", () => {
    updatePlayback();
    for (const { player } of cards) player.box.classList.toggle("needs-play", motionPreference.matches && player.video.paused);
  });

  // Filter tabs
  const tabs = [["all", "All"], ...VIDEO_CATEGORIES.filter(([id]) => VIDEOS.some((video) => video.category === id))];
  let shown = cards;
  filterBar.innerHTML = tabs.map(([id, label]) => `<button type="button" data-video-filter="${id}">${escapeHtml(label)}</button>`).join("");

  function applyFilter(id) {
    shown = cards.filter(({ item }) => id === "all" || item.category === id);
    for (const entry of cards) entry.card.hidden = !shown.includes(entry);
    for (const button of filterBar.children) button.setAttribute("aria-pressed", String(button.dataset.videoFilter === id));
    document.querySelector("#video-results").textContent = shown.length + (shown.length === 1 ? " video" : " videos");
  }
  filterBar.addEventListener("click", (event) => {
    const id = event.target.closest("button")?.dataset.videoFilter;
    if (!id) return;
    applyFilter(id);
    const url = new URL(location.href);
    if (id === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", id);
    history.replaceState(null, "", url);
  });
  const requested = new URLSearchParams(location.search).get("cat");
  applyFilter(tabs.some(([id]) => id === requested) ? requested : "all");

  // Large viewer
  let position = 0;
  const large = createPlayer(() => shown[position].item.title);
  viewerBox.append(large.box);
  large.toggle.addEventListener("click", () => {
    if (large.video.paused) large.play();
    else large.video.pause();
  });
  large.video.addEventListener("click", () => large.toggle.click());

  function showLarge(index) {
    position = (index + shown.length) % shown.length;
    const { item } = shown[position];
    large.video.poster = posterFile(item);
    large.video.src = videoFile(item);
    large.play();
    large.showState();
    document.querySelector("#viewer-title").textContent = item.title;
    document.querySelector("#viewer-count").textContent = position + 1 + " / " + shown.length;
    document.querySelector("#viewer-shop").href = productUrl(item.product);
  }

  function openViewer(entry) {
    viewer.showModal();
    updatePlayback();
    showLarge(shown.indexOf(entry));
  }

  for (const button of viewer.querySelectorAll(".viewer-arrow")) {
    button.addEventListener("click", () => showLarge(position + Number(button.dataset.step)));
  }
  viewer.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    showLarge(position + step);
  });
  let swipeStart = null;
  viewerBox.addEventListener("touchstart", (event) => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  viewerBox.addEventListener("touchend", (event) => {
    if (!swipeStart) return;
    const moveX = event.changedTouches[0].clientX - swipeStart.clientX;
    const moveY = event.changedTouches[0].clientY - swipeStart.clientY;
    swipeStart = null;
    if (Math.abs(moveX) < 45 || Math.abs(moveX) < Math.abs(moveY)) return;
    if (event.cancelable) event.preventDefault();
    showLarge(position + (moveX < 0 ? 1 : -1));
  });
  viewer.addEventListener("close", () => {
    large.video.pause();
    large.video.removeAttribute("src");
    large.video.load();
    updatePlayback();
  });

  // Sharing image and structured data
  const absolute = (path) => new URL(path, location.href).href;
  document.querySelector('meta[property="og:image"]').content = absolute(posterFile(VIDEOS[0]));
  const structured = document.createElement("script");
  structured.type = "application/ld+json";
  structured.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": VIDEOS.map((video) => ({
      "@type": "VideoObject",
      name: video.title,
      description: video.title + " at Tawakkal Seafood, Karachi.",
      thumbnailUrl: absolute(posterFile(video)),
      contentUrl: absolute(videoFile(video)),
      uploadDate: VIDEO_UPLOAD_DATE,
    })),
  });
  document.head.append(structured);
})();
