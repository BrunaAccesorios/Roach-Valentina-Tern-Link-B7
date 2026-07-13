const routineSteps = [...document.querySelectorAll("[data-routine-step]")];
const routineVideos = [...document.querySelectorAll("[data-routine-video]")];
const routineCurrent = document.querySelector("[data-routine-current]");
const routineSection = document.querySelector(".routine");
const routineProgress = document.querySelector("[data-routine-progress]");

if (routineSection && routineSteps.length && routineCurrent) {
  let currentIndex = -1;

  const setScene = (index) => {
    if (index === currentIndex) return;
    currentIndex = index;

    routineSteps.forEach((step, stepIndex) => {
      step.classList.toggle("is-before", stepIndex < index);
      step.classList.toggle("is-active", stepIndex === index);
      step.classList.toggle("is-after", stepIndex > index);
    });

    routineVideos.forEach((video, videoIndex) => {
      const isActive = videoIndex === index;
      video.classList.toggle("is-before", videoIndex < index);
      video.classList.toggle("is-active", isActive);
      video.classList.toggle("is-after", videoIndex > index);

      if (video instanceof HTMLVideoElement) {
        if (isActive) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      }
    });

    routineCurrent.textContent = String(index + 1).padStart(2, "0");
  };

  const updateRoutine = () => {
    const rect = routineSection.getBoundingClientRect();
    const scrollable = routineSection.offsetHeight - window.innerHeight;
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const index = Math.min(routineSteps.length - 1, Math.floor(progress * routineSteps.length));

    setScene(index);
    if (routineProgress) {
      routineProgress.style.transform = `scaleX(${progress})`;
    }
  };

  updateRoutine();
  window.addEventListener("scroll", updateRoutine, { passive: true });
  window.addEventListener("resize", updateRoutine);
}

const bikeExplorer = document.querySelector("[data-bike-explorer]");

if (bikeExplorer) {
  const explorerHotspots = [...bikeExplorer.querySelectorAll("[data-explorer-hotspot]")];
  const explorerCards = [...bikeExplorer.querySelectorAll("[data-explorer-card]")];
  const explorerCount = bikeExplorer.querySelector("[data-explorer-count]");
  const explorerPrev = bikeExplorer.querySelector("[data-explorer-prev]");
  const explorerNext = bikeExplorer.querySelector("[data-explorer-next]");
  const perspectiveButtons = [...bikeExplorer.querySelectorAll("[data-perspective]")];
  const bikeViews = [...bikeExplorer.querySelectorAll("[data-bike-view]")];
  let activeExplorerIndex = 0;
  let explorerClearTimer;

  const clearExplorerDetail = () => {
    window.clearTimeout(explorerClearTimer);

    explorerHotspots.forEach((hotspot) => {
      hotspot.classList.remove("is-active");
      hotspot.setAttribute("aria-expanded", "false");
    });

    explorerCards.forEach((card) => {
      card.classList.remove("is-active");
      card.setAttribute("aria-hidden", "false");
    });
  };

  const setExplorerDetail = (index) => {
    window.clearTimeout(explorerClearTimer);
    activeExplorerIndex = (index + explorerHotspots.length) % explorerHotspots.length;
    const activeKey = explorerHotspots[activeExplorerIndex].dataset.explorerHotspot;

    explorerHotspots.forEach((hotspot) => {
      const isActive = hotspot.dataset.explorerHotspot === activeKey;
      hotspot.classList.toggle("is-active", isActive);
      hotspot.setAttribute("aria-expanded", String(isActive));
    });

    explorerCards.forEach((card) => {
      const isActive = card.dataset.explorerCard === activeKey;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-hidden", "false");
    });

    if (explorerCount) {
      explorerCount.textContent = `${String(activeExplorerIndex + 1).padStart(2, "0")} / ${String(explorerHotspots.length).padStart(2, "0")}`;
    }
  };

  explorerHotspots.forEach((hotspot, index) => {
    hotspot.addEventListener("click", () => setExplorerDetail(index));
    hotspot.addEventListener("pointerenter", () => {
      if (window.matchMedia("(hover: hover)").matches) {
        window.clearTimeout(explorerClearTimer);
        setExplorerDetail(index);
      }
    });
    hotspot.addEventListener("pointerleave", () => {
      if (window.matchMedia("(hover: hover)").matches) {
        explorerClearTimer = window.setTimeout(clearExplorerDetail, 90);
      }
    });
  });

  explorerPrev?.addEventListener("click", () => setExplorerDetail(activeExplorerIndex - 1));
  explorerNext?.addEventListener("click", () => setExplorerDetail(activeExplorerIndex + 1));

  perspectiveButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedView = button.dataset.perspective;
      const isProfile = selectedView === "profile";

      perspectiveButtons.forEach((perspectiveButton) => {
        const isActive = perspectiveButton === button;
        perspectiveButton.classList.toggle("is-active", isActive);
        perspectiveButton.setAttribute("aria-pressed", String(isActive));
      });

      bikeViews.forEach((view) => {
        const isActive = view.dataset.bikeView === selectedView;
        view.classList.toggle("is-active", isActive);
        view.setAttribute("aria-hidden", String(!isActive));
      });

      bikeExplorer.classList.toggle("is-viewing-alternate", !isProfile);
    });
  });

  if (window.matchMedia("(hover: hover)").matches) {
    clearExplorerDetail();
  } else {
    setExplorerDetail(0);
  }
}

document.querySelectorAll("[data-card-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("[data-tech-card]");
    const isFlipped = card.classList.toggle("is-flipped");
    const front = card.querySelector(".glass-card__front");
    const back = card.querySelector(".glass-card__back");

    card.querySelectorAll("[data-card-toggle]").forEach((toggle) => {
      toggle.setAttribute("aria-expanded", String(isFlipped));
    });

    front.setAttribute("aria-hidden", String(isFlipped));
    back.setAttribute("aria-hidden", String(!isFlipped));
    front.toggleAttribute("inert", isFlipped);
    back.toggleAttribute("inert", !isFlipped);
  });
});

const navToggle = document.querySelector("[data-nav-toggle]");
const siteNav = document.querySelector("[data-site-nav]");
const siteHeader = document.querySelector("[data-site-header]");

if (navToggle && siteNav && siteHeader) {
  const closeNavigation = () => {
    siteHeader.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  const navigationLinks = [...siteNav.querySelectorAll("a")];
  const observedSections = navigationLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!current) return;

      navigationLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${current.target.id}`;
        link.toggleAttribute("aria-current", isCurrent);
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const urbanFlowVideo = document.querySelector(".urban-flow__media video");
const urbanFlowSection = document.querySelector(".urban-flow");
const urbanFlowStory = document.querySelector(".urban-flow__story");
const urbanFlowDetails = document.querySelector(".urban-flow__details");

if (urbanFlowSection && urbanFlowStory) {
  let flowTicking = false;

  const updateFlowTransition = () => {
    const rect = urbanFlowStory.getBoundingClientRect();
    const scrollable = Math.max(1, urbanFlowStory.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const eased = progress * progress * (3 - 2 * progress);
    const baseInset = window.innerWidth <= 700 ? 10 : 16;
    const titleOpacity = Math.max(0, 1 - progress / 0.42);
    const videoOpacity = Math.min(1, Math.max(0, (progress - 0.08) / 0.34));
    const labelOpacity = Math.min(1, Math.max(0, (progress - 0.68) / 0.18));
    const contentOpacity = Math.min(1, Math.max(0, (progress - 0.62) / 0.2));
    const overlayOpacity = Math.min(0.82, Math.max(0, (progress - 0.46) / 0.34));

    urbanFlowSection.style.setProperty("--flow-title-opacity", titleOpacity.toFixed(3));
    urbanFlowSection.style.setProperty("--flow-title-shift", `${(-70 * eased).toFixed(1)}px`);
    urbanFlowSection.style.setProperty("--flow-video-opacity", videoOpacity.toFixed(3));
    urbanFlowSection.style.setProperty("--flow-video-scale", (0.72 + 0.28 * eased).toFixed(4));
    urbanFlowSection.style.setProperty("--flow-video-inset", `${(baseInset * (1 - eased)).toFixed(2)}%`);
    urbanFlowSection.style.setProperty("--flow-label-opacity", labelOpacity.toFixed(3));
    urbanFlowSection.style.setProperty("--flow-content-opacity", contentOpacity.toFixed(3));
    urbanFlowSection.style.setProperty("--flow-content-shift", `${(34 * (1 - contentOpacity)).toFixed(1)}px`);
    urbanFlowSection.style.setProperty("--flow-overlay-opacity", overlayOpacity.toFixed(3));
    const contentVisible =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || progress > 0.68;
    urbanFlowSection.classList.toggle("is-content-visible", contentVisible);
    if (urbanFlowDetails) {
      urbanFlowDetails.toggleAttribute("inert", !contentVisible);
      urbanFlowDetails.setAttribute("aria-hidden", String(!contentVisible));
    }
    flowTicking = false;
  };

  const requestFlowUpdate = () => {
    if (flowTicking) return;
    flowTicking = true;
    window.requestAnimationFrame(updateFlowTransition);
  };

  updateFlowTransition();
  window.addEventListener("scroll", requestFlowUpdate, { passive: true });
  window.addEventListener("resize", requestFlowUpdate);
}

if (urbanFlowVideo) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reducedMotion.matches) {
    urbanFlowVideo.pause();
  } else {
    const videoObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          urbanFlowVideo.play().catch(() => {});
        } else {
          urbanFlowVideo.pause();
        }
      },
      { threshold: 0.2 }
    );

    videoObserver.observe(urbanFlowVideo);
  }
}

const accessoriesCarousel = document.querySelector("[data-accessories-carousel]");

if (accessoriesCarousel) {
  const viewport = accessoriesCarousel.querySelector("[data-carousel-viewport]");
  const track = accessoriesCarousel.querySelector(".accessories-carousel__track");
  const originalCards = [...accessoriesCarousel.querySelectorAll("[data-carousel-card]")];
  const previousButton = accessoriesCarousel.querySelector("[data-carousel-prev]");
  const nextButton = accessoriesCarousel.querySelector("[data-carousel-next]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originalCount = originalCards.length;
  const loopCopies = 5;
  const middleCopy = Math.floor(loopCopies / 2);
  const originalItems = originalCards.map((card, index) => {
    card.classList.remove("is-active");
    card.dataset.carouselOriginalIndex = String(index);
    return card.cloneNode(true);
  });

  track.replaceChildren();

  for (let copyIndex = 0; copyIndex < loopCopies; copyIndex += 1) {
    originalItems.forEach((item, itemIndex) => {
      const card = item.cloneNode(true);
      card.classList.remove("is-active");
      card.dataset.carouselOriginalIndex = String(itemIndex);
      card.dataset.carouselCopy = String(copyIndex);

      if (copyIndex !== middleCopy) {
        card.setAttribute("aria-hidden", "true");
        card.toggleAttribute("inert", true);
      }

      track.append(card);
    });
  }

  const cards = [...track.querySelectorAll("[data-carousel-card]")];
  const initialIndex = Math.min(
    originalCount - 1,
    Number(accessoriesCarousel.dataset.initialIndex || 0)
  );
  let activeVisualIndex = middleCopy * originalCount + initialIndex;
  let scrollTicking = false;
  let settleTimer = 0;
  let programmaticTimer = 0;
  let isProgrammaticScroll = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartScrollLeft = 0;

  const cardScrollLeft = (card) =>
    card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;

  const updateCarousel = (index) => {
    activeVisualIndex = Math.min(cards.length - 1, Math.max(0, index));
    cards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === activeVisualIndex);
    });
  };

  const centerCard = (index, smooth = true) => {
    updateCarousel(index);
    viewport.scrollTo({
      left: cardScrollLeft(cards[activeVisualIndex]),
      behavior: smooth && !reducedMotion.matches ? "smooth" : "auto",
    });
  };

  const normalizeLoopPosition = () => {
    const itemIndex = Number(cards[activeVisualIndex].dataset.carouselOriginalIndex || 0);
    const normalizedIndex = middleCopy * originalCount + itemIndex;
    const currentCopy = Math.floor(activeVisualIndex / originalCount);

    if (currentCopy !== middleCopy) {
      centerCard(normalizedIndex, false);
    }
  };

  const nearestCardIndex = () => {
    const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  viewport.addEventListener(
    "scroll",
    () => {
      if (isProgrammaticScroll) return;
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        updateCarousel(nearestCardIndex());
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(normalizeLoopPosition, 160);
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  const moveCarousel = (direction) => {
    window.clearTimeout(settleTimer);
    window.clearTimeout(programmaticTimer);
    isProgrammaticScroll = true;
    centerCard(activeVisualIndex + direction);
    programmaticTimer = window.setTimeout(() => {
      isProgrammaticScroll = false;
      normalizeLoopPosition();
    }, reducedMotion.matches ? 0 : 720);
  };

  previousButton.addEventListener("click", () => moveCarousel(-1));
  nextButton.addEventListener("click", () => moveCarousel(1));

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveCarousel(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveCarousel(1);
    }
  });

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    isDragging = true;
    dragStartX = event.clientX;
    dragStartScrollLeft = viewport.scrollLeft;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    event.preventDefault();
    viewport.scrollLeft = dragStartScrollLeft - (event.clientX - dragStartX);
  });

  const finishDragging = (event) => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove("is-dragging");
    if (viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }
    centerCard(nearestCardIndex());
  };

  viewport.addEventListener("pointerup", finishDragging);
  viewport.addEventListener("pointercancel", finishDragging);
  viewport.addEventListener("dragstart", (event) => event.preventDefault());

  window.requestAnimationFrame(() => centerCard(activeVisualIndex, false));
  window.addEventListener("resize", () => centerCard(activeVisualIndex, false));
}
