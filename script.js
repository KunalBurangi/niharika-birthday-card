/* ==========================================================================
   THE BIRTHDAY GREETING CARD - INTERACTIVE PAGE FLIP
   Client-Side Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. STATE & CONFIGURATION (Default values from Figma design)
  // --------------------------------------------------------------------------
  const defaultConfig = {
    name: 'Niharika',
    childhoodName: 'Little Niharika',
    age: 24,
    birthYear: 1995,
    date: 'November 30th',
    signoffMonogram: 'M',
    prize1: 'Candlelit Dinner & Unlimited Dessert',
    prize2: 'Cozy Weekend Roadtrip & Cabin Retreat',
    childhoodImg: 'assets/photos/1st-bday.jpeg',
    presentImg: 'assets/photos/25th_bday.jpeg',
    finaleImg: 'assets/photos/2025-bday.jpeg'
  };

  let config = { ...defaultConfig };

  // Load saved personalization from localStorage
  const savedConfig = localStorage.getItem('keepsake_birthday_cfg');
  if (savedConfig) {
    try {
      const parsed = JSON.parse(savedConfig);
      // Upgrade old placeholder URLs and default names
      if (parsed.name === 'Hannah') parsed.name = defaultConfig.name;
      if (parsed.childhoodName === 'Little Katie') parsed.childhoodName = defaultConfig.childhoodName;
      if (parsed.date === 'October 24th') parsed.date = defaultConfig.date;
      if (parsed.childhoodImg && parsed.childhoodImg.startsWith('https://images.unsplash.com/')) {
        parsed.childhoodImg = defaultConfig.childhoodImg;
      }
      if (parsed.presentImg && parsed.presentImg.startsWith('https://images.unsplash.com/')) {
        parsed.presentImg = defaultConfig.presentImg;
      }
      if (parsed.finaleImg && parsed.finaleImg.startsWith('https://images.unsplash.com/')) {
        parsed.finaleImg = defaultConfig.finaleImg;
      }
      config = { ...config, ...parsed };
    } catch (e) {
      console.error('Failed to parse saved config', e);
    }
  }

  // Current page state (1: Cover, 2: Memories, 3: Surprises, 4: Ritual)
  let currentPage = 1;
  const totalPages = 4;

  // --------------------------------------------------------------------------
  // 2. DOM REFERENCES
  // --------------------------------------------------------------------------
  const spreadPages = document.querySelectorAll('.spread-page');
  const pageDots = document.querySelectorAll('.page-dot');
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const pageIndicatorText = document.getElementById('page-indicator-text');
  
  const mainWaxSeal = document.getElementById('main-wax-seal');
  const unfoldBtn = document.getElementById('unfold-btn');
  const melodyBtn = document.getElementById('melody-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const customizeBtn = document.getElementById('customize-btn');
  const appBar = document.querySelector('.app-bar');

  // Modals & Dialogs
  const letterDialog = document.getElementById('letter-dialog');
  const dialogLetterBadge = document.getElementById('dialog-letter-badge');
  const dialogLetterTitle = document.getElementById('dialog-letter-title');
  const dialogLetterText = document.getElementById('dialog-letter-text');
  const dialogCloseBtn = document.getElementById('dialog-close-btn');
  const dialogDoneBtn = document.getElementById('dialog-done-btn');

  const memoryDialog = document.getElementById('memory-dialog');
  const memoryModalImg = document.getElementById('memory-modal-img');
  const memoryModalTitle = document.getElementById('memory-modal-title');
  const memoryModalDesc = document.getElementById('memory-modal-desc');
  const memoryCloseBtn = document.getElementById('memory-close-btn');

  const settingsDialog = document.getElementById('settings-dialog');
  const settingsCloseBtn = document.getElementById('settings-close-btn');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const resetSettingsBtn = document.getElementById('reset-settings-btn');

  // Candle & Wish Ritual
  const micBlowBtn = document.getElementById('mic-blow-btn');
  const micBtnLabel = document.getElementById('mic-btn-label');
  const tapBlowBtn = document.getElementById('tap-blow-btn');
  const relightBtn = document.getElementById('relight-btn');
  const wishSuccessCard = document.getElementById('wish-success-card');
  const candles = document.querySelectorAll('.candle');
  let areCandlesBlown = false;
  let audioContext = null;
  let micStream = null;
  let isListeningMic = false;

  // --------------------------------------------------------------------------
  // 3. APPLY PERSONALIZED CONFIGURATION TO UI
  // --------------------------------------------------------------------------
  function applyConfig() {
    const currentYear = new Date().getFullYear();
    document.title = `A Special Keepsake • Happy Birthday ${config.name}`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };

    // Cover Page
    setText('edition-badge', `${config.date.toUpperCase()} • KEEPSAKE EDITION`);
    setText('cover-date-text', `${config.date.toUpperCase()} • EDITION ${currentYear}`);
    setText('cover-recipient-subhead', `MY PRECIOUS ONE • ${config.name.toUpperCase()}`);

    // Memories Page
    setText('childhood-era-tag', `Vintage Era '${String(config.birthYear).slice(-2)}`);
    setText('childhood-caption-title', `${config.childhoodName} • ${config.birthYear}`);
    setText('present-age-tag', `• ${config.name.toUpperCase()} TODAY • ${config.age} YEARS`);
    setText('present-caption-title', `${config.name} Today • My Entire World`);
    setText('slider-age-badge', `${config.birthYear} ↔ ${currentYear}`);

    // Finale Page
    setText('monogram-badge', config.signoffMonogram.toUpperCase());
    setText('cake-year-badge', `★ ${currentYear} ★`);
    setText('success-birthday-message', `Happy ${config.age}th Birthday, ${config.name}! May every dream you wished tonight bloom beautifully.`);

    // Prizes
    setText('prize-1-title', config.prize1);
    setText('prize-2-title', config.prize2);

    // Photos
    if (config.childhoodImg) {
      const cImg = document.getElementById('childhood-img');
      if (cImg) cImg.src = config.childhoodImg;
      const cbImg = document.getElementById('compare-before-img');
      if (cbImg) cbImg.src = config.childhoodImg;
    }
    if (config.presentImg) {
      const pImg = document.getElementById('present-img');
      if (pImg) pImg.src = config.presentImg;
      const caImg = document.getElementById('compare-after-img');
      if (caImg) caImg.src = config.presentImg;
    }
    if (config.finaleImg) {
      const fImg = document.getElementById('finale-img');
      if (fImg) fImg.src = config.finaleImg;
    }

    // Populate Settings Form inputs
    setVal('cfg-name', config.name);
    setVal('cfg-childhood-name', config.childhoodName);
    setVal('cfg-age', config.age);
    setVal('cfg-birth-year', config.birthYear);
    setVal('cfg-date', config.date);
    setVal('cfg-signoff-monogram', config.signoffMonogram);
    setVal('cfg-prize-1', config.prize1);
    setVal('cfg-prize-2', config.prize2);
  }

  applyConfig();

  // --------------------------------------------------------------------------
  // 4. REALISTIC 3D BOOK PAGE TURNING ENGINE
  // --------------------------------------------------------------------------
  const pageTitles = [
    'COVER • 1 OF 4',
    'PAGE 2 • MEMORIES CHAPTER',
    'PAGE 3 • SECRETS & SURPRISES',
    'PAGE 4 • THE GRAND FINALE'
  ];

  const pageFlipper = document.getElementById('page-flipper');
  const flipperFront = document.getElementById('flipper-front');
  const flipperBack = document.getElementById('flipper-back');
  let isPageTurning = false;

  const bookContainer = document.getElementById('book-container');
  const coverEnvelope = document.getElementById('cover-envelope');

  function goToPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > totalPages || pageNumber === currentPage || isPageTurning) return;
    isPageTurning = true;

    const isForward = pageNumber > currentPage;
    const oldPage = currentPage;
    currentPage = pageNumber;

    if (bookContainer) {
      bookContainer.classList.toggle('envelope-mode', currentPage === 1);
    }

    const oldPageEl = document.querySelector(`.spread-page[data-page="${oldPage}"]`);
    const newPageEl = document.querySelector(`.spread-page[data-page="${currentPage}"]`);

    // Prepare 3D leaf faces (only between 2-page spreads; Envelope <-> Book transitions directly)
    if (pageFlipper && oldPageEl && newPageEl && oldPage !== 1 && currentPage !== 1) {
      // Remove previous clones
      const oldFrontContent = flipperFront.querySelector('.flipper-clone');
      if (oldFrontContent) oldFrontContent.remove();
      const oldBackContent = flipperBack.querySelector('.flipper-clone');
      if (oldBackContent) oldBackContent.remove();

      if (isForward) {
        // Flipping forward: Right page of old spread turns over to reveal new spread
        const oldRight = oldPageEl.querySelector('.right-page');
        const newLeft = newPageEl.querySelector('.left-page');
        if (oldRight) {
          const cloneFront = oldRight.cloneNode(true);
          cloneFront.classList.add('flipper-clone');
          flipperFront.appendChild(cloneFront);
        }
        if (newLeft) {
          const cloneBack = newLeft.cloneNode(true);
          cloneBack.classList.add('flipper-clone');
          flipperBack.appendChild(cloneBack);
        }

        newPageEl.classList.add('active');
        oldPageEl.classList.remove('active');

        pageFlipper.className = 'page-flipper flipping-forward';
      } else {
        // Flipping backward: Left page flips back onto right
        const oldLeft = oldPageEl.querySelector('.left-page');
        const newRight = newPageEl.querySelector('.right-page');
        if (newRight) {
          const cloneFront = newRight.cloneNode(true);
          cloneFront.classList.add('flipper-clone');
          flipperFront.appendChild(cloneFront);
        }
        if (oldLeft) {
          const cloneBack = oldLeft.cloneNode(true);
          cloneBack.classList.add('flipper-clone');
          flipperBack.appendChild(cloneBack);
        }

        newPageEl.classList.add('active');
        oldPageEl.classList.remove('active');

        pageFlipper.className = 'page-flipper flipping-backward';
      }

      playPaperSound();

      setTimeout(() => {
        pageFlipper.className = 'page-flipper';
        isPageTurning = false;
      }, 820);
    } else {
      spreadPages.forEach(page => {
        const pNum = parseInt(page.getAttribute('data-page'), 10);
        page.classList.toggle('active', pNum === currentPage);
      });
      isPageTurning = false;
      playPaperSound();
    }

    pageDots.forEach(dot => {
      const pNum = parseInt(dot.getAttribute('data-page'), 10);
      dot.classList.toggle('active', pNum === currentPage);
    });

    prevPageBtn.disabled = (currentPage === 1);
    nextPageBtn.disabled = (currentPage === totalPages);

    if (currentPage === 2 && !timelineSeenOnce) {
      nextPageBtn.classList.add('hidden');
    } else {
      nextPageBtn.classList.remove('hidden');
    }

    if (currentPage === totalPages) {
      nextPageBtn.innerHTML = `<span>End of Folio</span>`;
    } else {
      nextPageBtn.innerHTML = `<span>Turn Page</span> <span class="arrow">→</span>`;
    }

    pageIndicatorText.textContent = pageTitles[currentPage - 1];
    if (currentPage === 2) {
      startTimelineAutoplay();
    } else {
      stopTimelineAutoplay();
    }
    if (currentPage === 4) {
      stopMusic(false);
    } else {
      startMusicIfAllowed();
    }
  }

  prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
  nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));

  pageDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetPage = parseInt(dot.getAttribute('data-page'), 10);
      goToPage(targetPage);
    });
  });

  // Cover Envelope interactions: Break Seal, Lift 3D Flap & Open Book
  function handleCoverUnfold() {
    if (isPageTurning) return;
    playWaxCrackSound();
    createSealParticles();
    if (coverEnvelope) coverEnvelope.classList.add('opening');

    setTimeout(() => {
      goToPage(2);
      if (coverEnvelope) coverEnvelope.classList.remove('opening');
    }, 800);
  }

  if (mainWaxSeal) mainWaxSeal.addEventListener('click', handleCoverUnfold);
  if (unfoldBtn) unfoldBtn.addEventListener('click', handleCoverUnfold);

  // --------------------------------------------------------------------------
  // 4b. BIRTHDAY VIDEO PLAYER & TIMED CAKE REVEAL (Page 4)
  // --------------------------------------------------------------------------
  const birthdayVideo = document.getElementById('birthday-video');
  const videoOverlay = document.getElementById('video-overlay');
  const videoPlayBtn = document.getElementById('video-play-btn');
  const videoMuteBtn = document.getElementById('video-mute-btn');
  const videoProgressWrap = document.getElementById('video-progress-wrap');
  const videoProgressBar = document.getElementById('video-progress-bar');
  const videoTimeDisplay = document.getElementById('video-time-display');
  const videoRevealHint = document.getElementById('video-reveal-hint');
  const cakeStage = document.getElementById('cake-ritual-stage');
  const ritualControlsEl = document.querySelector('.ritual-controls');
  let cakeRevealed = false;
  let videoStartedOnPage4 = false;
  const CAKE_REVEAL_DELAY = 60; // seconds

  const finaleRight = document.querySelector('.finale-right');

  // Initially hide the cake and controls, focus video on right page
  function initVideoState() {
    if (finaleRight) {
      finaleRight.classList.add('video-focus');
    }
    if (cakeStage) {
      cakeStage.classList.add('cake-hidden');
      cakeStage.classList.remove('cake-revealing');
    }
    if (ritualControlsEl) {
      ritualControlsEl.classList.add('controls-hidden');
      ritualControlsEl.classList.remove('controls-revealing');
    }
  }
  initVideoState();

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function revealCake() {
    if (cakeRevealed) return;
    cakeRevealed = true;

    // Restore normal layout on right page
    if (finaleRight) {
      finaleRight.classList.remove('video-focus');
    }

    // Move the video player to the left page
    const finaleLeft = document.querySelector('.finale-left');
    const finaleLeftInner = finaleLeft ? finaleLeft.querySelector('.page-inner') : null;

    if (finaleLeftInner && videoOverlay) {
      // Move the video DOM node into the left page's inner container
      finaleLeftInner.appendChild(videoOverlay);
      finaleLeft.classList.add('video-relocated');
    }

    // Hide the reveal hint (no longer needed)
    if (videoRevealHint) videoRevealHint.classList.add('hidden');

    // Show the cake and controls on the right side
    if (cakeStage) {
      cakeStage.classList.remove('cake-hidden');
      cakeStage.classList.add('cake-revealing');
    }
    if (ritualControlsEl) {
      ritualControlsEl.classList.remove('controls-hidden');
      ritualControlsEl.classList.add('controls-revealing');
    }

    playChimeSound();
  }

  if (birthdayVideo) {
    // Stop background Happy Birthday music when the video message plays
    birthdayVideo.addEventListener('play', () => {
      videoIsPlaying = true;
      stopMusic(false);
    });

    birthdayVideo.addEventListener('pause', () => {
      videoIsPlaying = false;
    });

    // Play/Pause toggle
    videoPlayBtn.addEventListener('click', () => {
      if (birthdayVideo.paused || birthdayVideo.ended) {
        birthdayVideo.play();
        videoPlayBtn.textContent = '⏸';
      } else {
        birthdayVideo.pause();
        videoPlayBtn.textContent = '▶';
      }
    });

    // Mute toggle
    videoMuteBtn.addEventListener('click', () => {
      birthdayVideo.muted = !birthdayVideo.muted;
      videoMuteBtn.textContent = birthdayVideo.muted ? '🔇' : '🔊';
    });

    // Progress bar update
    birthdayVideo.addEventListener('timeupdate', () => {
      if (!birthdayVideo.duration) return;
      const pct = (birthdayVideo.currentTime / birthdayVideo.duration) * 100;
      videoProgressBar.style.width = `${pct}%`;
      videoTimeDisplay.textContent = `${formatTime(birthdayVideo.currentTime)} / ${formatTime(birthdayVideo.duration)}`;

      // Reveal cake after CAKE_REVEAL_DELAY seconds of playback
      if (birthdayVideo.currentTime >= CAKE_REVEAL_DELAY && !cakeRevealed) {
        revealCake();
      }
    });

    // Seek on progress bar click
    videoProgressWrap.addEventListener('click', (e) => {
      const rect = videoProgressWrap.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      birthdayVideo.currentTime = pct * birthdayVideo.duration;
    });

    // When video ends, definitely reveal the cake
    birthdayVideo.addEventListener('ended', () => {
      videoPlayBtn.textContent = '▶';
      if (!cakeRevealed) revealCake();
    });

    // Auto-play video when arriving at Page 4
    const origGoToPage = goToPage;
    // We override goToPage to hook into page navigation
    // (the original function is a closure variable, so we patch it)
  }

  // Hook: auto-play video when page 4 becomes active, pause when leaving
  const bookSpread = document.getElementById('book-spread');
  if (bookSpread && birthdayVideo) {
    const observer = new MutationObserver(() => {
      const page4 = document.querySelector('.spread-page[data-page="4"]');
      if (page4 && page4.classList.contains('active')) {
        if (!videoStartedOnPage4) {
          videoStartedOnPage4 = true;
          birthdayVideo.play().then(() => {
            videoPlayBtn.textContent = '⏸';
          }).catch(() => {
            // Autoplay blocked; user needs to click play
            videoPlayBtn.textContent = '▶';
          });
        }
      } else {
        // Leaving page 4 — pause but don't reset
        if (!birthdayVideo.paused) {
          birthdayVideo.pause();
          videoPlayBtn.textContent = '▶';
        }
      }
    });
    observer.observe(bookSpread, { childList: false, subtree: true, attributes: true, attributeFilter: ['class'] });
  }


  // --------------------------------------------------------------------------
  // 5 & 6. AUTOMATIC MEMORY TIMELINE SPREAD (Page 2)
  // --------------------------------------------------------------------------
  const timelineSlides = [
    // Milestone 0: 1st Birthday
    { milestone: 0, label: '🎂 1st Birthday', subtitle: 'THE VERY BEGINNING', quote: '“Tiny steps, bright eyes, and already stealing everyone’s heart.”', left: 'assets/photos/1st-bday.jpeg', right: 'assets/photos/1st-bday-with-papa.jpeg' },
    // Milestone 1: 3rd - 4th Birthday & Childhood
    { milestone: 1, label: '🧸 3rd & 4th Birthday', subtitle: 'GROWING UP GORGEOUS', quote: '“Every version of you — from childhood giggles to today — is my favorite.”', left: 'assets/photos/3st-bday.jpeg', right: 'assets/photos/4th_bday.jpeg' },
    { milestone: 1, label: '🧸 3rd & 4th Birthday', subtitle: 'GROWING UP GORGEOUS', quote: '“Every version of you — from childhood giggles to today — is my favorite.”', left: 'assets/photos/school_anual_func.jpeg', right: 'assets/photos/with_grandmaa.jpeg' },
    { milestone: 1, label: '🧸 3rd & 4th Birthday', subtitle: 'GROWING UP GORGEOUS', quote: '“Every version of you — from childhood giggles to today — is my favorite.”', left: 'assets/photos/GrandmasHome.jpeg', right: 'assets/photos/some-navratri.jpeg' },
    { milestone: 1, label: '🧸 3rd & 4th Birthday', subtitle: 'GROWING UP GORGEOUS', quote: '“Every version of you — from childhood giggles to today — is my favorite.”', left: 'assets/photos/tirupatiVisit.jpeg', right: 'assets/photos/4th_bday.jpeg' },
    // Milestone 2: 18th - 20th Birthday & Hostel Era
    { milestone: 2, label: '🎓 18th–20th Birthday', subtitle: 'HOSTEL & COLLEGE ERA', quote: '“Midnight hostel birthdays, fearless eras, and unforgettable memories.”', left: 'assets/photos/18th_bday.jpeg', right: 'assets/photos/19th_bday.jpeg' },
    { milestone: 2, label: '🎓 18th–20th Birthday', subtitle: 'HOSTEL & COLLEGE ERA', quote: '“Midnight hostel birthdays, fearless eras, and unforgettable memories.”', left: 'assets/photos/20th_bday.jpeg', right: 'assets/photos/20th_with_friends.jpeg' },
    { milestone: 2, label: '🎓 18th–20th Birthday', subtitle: 'HOSTEL & COLLEGE ERA', quote: '“Midnight hostel birthdays, fearless eras, and unforgettable memories.”', left: 'assets/photos/hostel_bday.jpeg', right: 'assets/photos/bday_in_hostel_1.jpeg' },
    { milestone: 2, label: '🎓 18th–20th Birthday', subtitle: 'HOSTEL & COLLEGE ERA', quote: '“Midnight hostel birthdays, fearless eras, and unforgettable memories.”', left: 'assets/photos/pink_hair_era.jpeg', right: 'assets/photos/utopia_days.jpeg' },
    { milestone: 2, label: '🎓 18th–20th Birthday', subtitle: 'HOSTEL & COLLEGE ERA', quote: '“Midnight hostel birthdays, fearless eras, and unforgettable memories.”', left: 'assets/photos/bday_in_hostel_2.jpeg', right: 'assets/photos/utopia_days_2.jpeg' },
    // Milestone 3: 22nd - 25th Birthday & Milestones
    { milestone: 3, label: '✨ 22nd–25th Birthday', subtitle: 'SHINING BRIGHTER', quote: '“From Master’s graduation to your first job — watching you shine is pure magic.”', left: 'assets/photos/22nd_bday.jpeg', right: 'assets/photos/23rd_bday.jpeg' },
    { milestone: 3, label: '✨ 22nd–25th Birthday', subtitle: 'SHINING BRIGHTER', quote: '“From Master’s graduation to your first job — watching you shine is pure magic.”', left: 'assets/photos/master\'s_completion.jpeg', right: 'assets/photos/first_ever_day_of_job.jpeg' },
    { milestone: 3, label: '✨ 22nd–25th Birthday', subtitle: 'SHINING BRIGHTER', quote: '“From Master’s graduation to your first job — watching you shine is pure magic.”', left: 'assets/photos/Ralph_lauren_days.jpeg', right: 'assets/photos/25th_bday.jpeg' },
    { milestone: 3, label: '✨ 22nd–25th Birthday', subtitle: 'SHINING BRIGHTER', quote: '“From Master’s graduation to your first job — watching you shine is pure magic.”', left: 'assets/photos/2025-bday.jpeg', right: 'assets/photos/withKushi.jpeg' },
    // Milestone 4: Us Together
    { milestone: 4, label: '♥ Us Together', subtitle: 'MY FAVORITE CHAPTER', quote: '“Every road led me to you — and every moment with you is home.”', left: 'assets/photos/with_me.1.jpeg', right: 'assets/photos/with_me_2.jpeg' },
    { milestone: 4, label: '♥ Us Together', subtitle: 'MY FAVORITE CHAPTER', quote: '“Every road led me to you — and every moment with you is home.”', left: 'assets/photos/With_me_3.jpeg', right: 'assets/photos/with_me_4.jpeg' },
    { milestone: 4, label: '♥ Us Together', subtitle: 'MY FAVORITE CHAPTER', quote: '“Every road led me to you — and every moment with you is home.”', left: 'assets/photos/with_me_5.jpeg', right: 'assets/photos/with_me_6.jpeg' }
  ];

  const tlPhotoLeft = document.getElementById('timeline-photo-left');
  const tlPhotoRight = document.getElementById('timeline-photo-right');
  const tlMilestoneLabel = document.getElementById('timeline-milestone-label');
  const tlChapterSubtitle = document.getElementById('timeline-chapter-subtitle');
  const tlCounterText = document.getElementById('timeline-counter-text');
  const tlQuote = document.getElementById('timeline-quote');
  const tlBarFill = document.getElementById('timeline-bar-fill');
  const tlPauseBtn = document.getElementById('timeline-pause-btn');
  const tlAutoStatus = document.getElementById('timeline-auto-status');
  const milestoneSteps = document.querySelectorAll('.milestone-step');

  let tlIndex = 0;
  let tlTimer = null;
  let tlPaused = false;
  let timelineSeenOnce = false;

  function renderTimelineSlide(idx, animate = true) {
    const slide = timelineSlides[idx];
    if (!slide || !tlPhotoLeft || !tlPhotoRight) return;

    if (idx === timelineSlides.length - 1 && !timelineSeenOnce) {
      timelineSeenOnce = true;
      if (currentPage === 2 && nextPageBtn) {
        nextPageBtn.classList.remove('hidden');
      }
    }

    const updateContent = () => {
      tlPhotoLeft.src = slide.left;
      tlPhotoRight.src = slide.right;
      if (tlMilestoneLabel) tlMilestoneLabel.textContent = slide.label;
      if (tlChapterSubtitle) tlChapterSubtitle.textContent = slide.subtitle;
      if (tlQuote) tlQuote.textContent = slide.quote;
      if (tlCounterText) tlCounterText.textContent = `${idx + 1} / ${timelineSlides.length}`;
      if (tlBarFill) {
        const pct = ((idx + 1) / timelineSlides.length) * 100;
        tlBarFill.style.width = `${pct}%`;
      }
      milestoneSteps.forEach(step => {
        const m = parseInt(step.getAttribute('data-milestone'), 10);
        step.classList.toggle('active', m === slide.milestone);
      });
    };

    const preloadImage = (src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve;
      img.src = src;
    });

    if (animate) {
      tlPhotoLeft.classList.add('fading');
      tlPhotoRight.classList.add('fading');
      Promise.all([
        preloadImage(slide.left),
        preloadImage(slide.right),
        new Promise((r) => setTimeout(r, 280))
      ]).then(() => {
        updateContent();
        tlPhotoLeft.classList.remove('fading');
        tlPhotoRight.classList.remove('fading');
      });
    } else {
      updateContent();
    }
  }

  let preloadedAllTimeline = false;
  function preloadAllTimelineImages() {
    if (preloadedAllTimeline) return;
    preloadedAllTimeline = true;
    timelineSlides.forEach((s) => {
      const i1 = new Image(); i1.src = s.left;
      const i2 = new Image(); i2.src = s.right;
    });
  }

  function startTimelineAutoplay() {
    preloadAllTimelineImages();
    stopTimelineAutoplay();
    if (tlPaused) return;
    tlTimer = setInterval(() => {
      tlIndex = (tlIndex + 1) % timelineSlides.length;
      renderTimelineSlide(tlIndex, true);
    }, 3500);
  }

  function stopTimelineAutoplay() {
    if (tlTimer) {
      clearInterval(tlTimer);
      tlTimer = null;
    }
  }

  if (tlPauseBtn) {
    tlPauseBtn.addEventListener('click', () => {
      tlPaused = !tlPaused;
      tlPauseBtn.textContent = tlPaused ? '▶ Resume' : '⏸ Pause';
      if (tlAutoStatus) {
        tlAutoStatus.textContent = tlPaused ? '⏸ Timeline Paused' : '✦ Playing Memories Automatically';
      }
      if (tlPaused) {
        stopTimelineAutoplay();
      } else {
        startTimelineAutoplay();
      }
    });
  }

  milestoneSteps.forEach(step => {
    step.addEventListener('click', () => {
      const m = parseInt(step.getAttribute('data-milestone'), 10);
      const firstSlideIdx = timelineSlides.findIndex(s => s.milestone === m);
      if (firstSlideIdx !== -1) {
        tlIndex = firstSlideIdx;
        renderTimelineSlide(tlIndex, true);
        if (!tlPaused) startTimelineAutoplay();
      }
    });
  });

  // Initialize first slide
  renderTimelineSlide(0, false);

  // --------------------------------------------------------------------------
  // 7. HEART-SHAPED ENVELOPES -> HEART-SHAPED POSTCARD MODAL (Page 3)
  // --------------------------------------------------------------------------
  const letterContents = {
    'low-days': {
      badge: 'POSTCARD № 01 • FOR LOW DAYS',
      title: 'Open When You Need Love',
      html: `
        <p>My Dearest ${config.name},</p>
        <p>If today ever feels heavy or overwhelming, remember how deeply resilient, radiant, and cherished you are. You illuminate every single room you enter.</p>
        <p>Take a slow breath — I am always right beside you, cheering for you with my whole heart. ♡</p>
      `
    },
    'giggle': {
      badge: 'POSTCARD № 02 • GIGGLE THERAPY',
      title: 'Open When You Need a Smile',
      html: `
        <p>Hey Birthday Girl,</p>
        <p>Remember those moments when we couldn't stop laughing and every time we looked at each other it just got ten times funnier?</p>
        <p>Your laugh is literally my favorite sound in the entire universe. Now smile that radiant smile and come get your birthday hugs! ✧</p>
      `
    },
    'promise': {
      badge: 'POSTCARD № 03 • FOREVER PROMISE',
      title: 'My Birthday Promise to You',
      html: `
        <p>Dearest ${config.name},</p>
        <p>For this year and every year after, I promise to keep celebrating you, listening to your dreams, and making ordinary days feel like magic.</p>
        <p>Thank you for being my favorite chapter of life. ♡</p>
      `
    },
    'adore': {
      badge: 'POSTCARD № 04 • BIRTHDAY WISH',
      title: 'Why You Mean Everything',
      html: `
        <p>Happy Birthday, ${config.name}!</p>
        <p>Watching you grow, shine, and chase everything you care about is the greatest joy. May this new year bring you endless laughter, warmth, and every dream your heart can hold. ✦</p>
      `
    }
  };

  document.querySelectorAll('.heart-env-card').forEach(card => {
    card.addEventListener('click', () => {
      const type = card.getAttribute('data-letter');
      const content = letterContents[type];
      if (content && letterDialog) {
        playWaxCrackSound();
        dialogLetterBadge.textContent = content.badge;
        dialogLetterTitle.textContent = content.title;
        dialogLetterText.innerHTML = content.html;
        openModal(letterDialog);
      }
    });
  });

  // --------------------------------------------------------------------------
  // 8. INTERACTIVE SCRATCH-OFF FOIL CARDS (Page 3)
  // --------------------------------------------------------------------------
  function setupScratchCard(canvasId, statusId, isRose) {
    const canvas = document.getElementById(canvasId);
    const statusText = document.getElementById(statusId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let scratchedPercentage = 0;
    let isCleared = false;

    function initFoil() {
      const width = canvas.width;
      const height = canvas.height;

      // Draw metallic gradient background
      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (isRose) {
        grad.addColorStop(0, '#e58ea4');
        grad.addColorStop(0.3, '#fbe3eb');
        grad.addColorStop(0.6, '#b84d6b');
        grad.addColorStop(1, '#f3b4c6');
      } else {
        grad.addColorStop(0, '#d4af37');
        grad.addColorStop(0.3, '#fff4cc');
        grad.addColorStop(0.6, '#aa8225');
        grad.addColorStop(1, '#f7df99');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Add glitter speckles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Foil text label
      ctx.fillStyle = isRose ? '#68152e' : '#4d390a';
      ctx.font = 'bold 12px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ SCRATCH TO REVEAL SURPRISE ✦', width / 2, height / 2);
      ctx.font = '10px Montserrat, sans-serif';
      ctx.fillText('(Rub with cursor or finger)', width / 2, height / 2 + 18);
    }

    initFoil();

    function scratch(x, y) {
      if (isCleared) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      checkProgress();
    }

    let checkThrottle = null;
    function checkProgress() {
      if (checkThrottle || isCleared) return;
      checkThrottle = setTimeout(() => {
        checkThrottle = null;
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imgData.data;
        let transparentPixels = 0;

        for (let i = 3; i < pixels.length; i += 16) {
          if (pixels[i] === 0) transparentPixels++;
        }

        const totalSampled = pixels.length / 16;
        scratchedPercentage = Math.round((transparentPixels / totalSampled) * 100);
        statusText.textContent = `✨ ${scratchedPercentage}% FOIL SCRATCHED`;

        if (scratchedPercentage > 52 && !isCleared) {
          isCleared = true;
          canvas.style.transition = 'opacity 0.6s ease';
          canvas.style.opacity = '0';
          statusText.textContent = `🎉 SURPRISE UNLOCKED!`;
          playChimeSound();
          triggerMiniConfetti(canvas);
        }
      }, 100);
    }

    function getCoords(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    canvas.addEventListener('mousedown', (e) => {
      isDrawing = true;
      const { x, y } = getCoords(e);
      scratch(x, y);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDrawing) return;
      const { x, y } = getCoords(e);
      scratch(x, y);
    });

    window.addEventListener('mouseup', () => { isDrawing = false; });

    canvas.addEventListener('touchstart', (e) => {
      isDrawing = true;
      const { x, y } = getCoords(e);
      scratch(x, y);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDrawing) return;
      const { x, y } = getCoords(e);
      scratch(x, y);
    }, { passive: true });

    window.addEventListener('touchend', () => { isDrawing = false; });
  }

  setupScratchCard('scratch-canvas-1', 'scratch-status-1', false);
  setupScratchCard('scratch-canvas-2', 'scratch-status-2', true);

  // --------------------------------------------------------------------------
  // 9. THE RITUAL: CANDLE BLOWING & CONFETTI EXPLOSION (Page 4)
  // --------------------------------------------------------------------------
  function blowOutCandles() {
    if (areCandlesBlown) return;
    areCandlesBlown = true;

    // Extinguish candles
    candles.forEach((c, idx) => {
      setTimeout(() => {
        c.classList.add('blown');
      }, idx * 120);
    });

    // Sounds & UI
    playBlowSound();
    setTimeout(() => {
      playBirthdayFanfare();
      fireFullConfetti();
      wishSuccessCard.classList.remove('hidden');
      tapBlowBtn.classList.add('hidden');
      micBlowBtn.classList.add('hidden');
      relightBtn.classList.remove('hidden');
    }, 400);

    // Stop mic stream if active
    stopMicListening();
  }

  function relightCandles() {
    areCandlesBlown = false;
    candles.forEach(c => c.classList.remove('blown'));
    wishSuccessCard.classList.add('hidden');
    tapBlowBtn.classList.remove('hidden');
    micBlowBtn.classList.remove('hidden');
    relightBtn.classList.add('hidden');
    playChimeSound();
  }

  tapBlowBtn.addEventListener('click', blowOutCandles);
  relightBtn.addEventListener('click', relightCandles);

  // Microphone Blowing Detection
  async function toggleMicListening() {
    if (isListeningMic) {
      stopMicListening();
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioCtx();
      const source = audioContext.createMediaStreamSource(micStream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      isListeningMic = true;
      micBtnLabel.textContent = 'Listening... Blow gently into mic!';
      micBlowBtn.style.background = 'linear-gradient(135deg, #188043 0%, #0d5228 100%)';

      let blowFrames = 0;

      function detectBlow() {
        if (!isListeningMic || areCandlesBlown) return;
        analyser.getByteFrequencyData(dataArray);

        // Sum volume across low frequencies (wind noise from blowing into mic)
        let sum = 0;
        for (let i = 0; i < 20; i++) {
          sum += dataArray[i];
        }
        let avg = sum / 20;

        if (avg > 75) {
          blowFrames++;
          // Candle flames flicker violently when detecting breath
          candles.forEach(c => {
            const flame = c.querySelector('.flame');
            if (flame) flame.style.transform = `scale(0.8, 1.3) skewX(${Math.random() * 20 - 10}deg)`;
          });

          if (blowFrames > 5) {
            blowOutCandles();
            return;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        requestAnimationFrame(detectBlow);
      }

      detectBlow();
    } catch (err) {
      console.warn('Microphone permission denied or unavailable:', err);
      alert('Microphone access was denied or is not supported. You can use the "Tap Gentle Breeze" button to blow out the candles!');
      stopMicListening();
    }
  }

  function stopMicListening() {
    isListeningMic = false;
    micBtnLabel.textContent = 'Enable Mic to Blow Out Candles';
    micBlowBtn.style.background = '';
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      micStream = null;
    }
  }

  micBlowBtn.addEventListener('click', toggleMicListening);

  // --------------------------------------------------------------------------
  // 10. REALISTIC FULLSCREEN CANVAS CONFETTI ENGINE
  // --------------------------------------------------------------------------
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let isConfettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function fireFullConfetti() {
    const colors = ['#e62044', '#dfba63', '#ffffff', '#ffd899', '#f06292', '#801830', '#cda851'];
    const particleCount = 200;

    for (let i = 0; i < particleCount; i++) {
      confettiParticles.push({
        x: confettiCanvas.width / 2 + (Math.random() * 200 - 100),
        y: confettiCanvas.height * 0.65,
        vx: (Math.random() - 0.5) * 16,
        vy: -(Math.random() * 14 + 10),
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        isStar: Math.random() > 0.6
      });
    }

    if (!isConfettiRunning) {
      isConfettiRunning = true;
      animateConfetti();
    }
  }

  function triggerMiniConfetti(element) {
    const rect = element.getBoundingClientRect();
    const colors = ['#dfba63', '#fff', '#e62044'];
    for (let i = 0; i < 40; i++) {
      confettiParticles.push({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        vx: (Math.random() - 0.5) * 8,
        vy: -(Math.random() * 8 + 3),
        size: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        opacity: 1,
        isStar: false
      });
    }
    if (!isConfettiRunning) {
      isConfettiRunning = true;
      animateConfetti();
    }
  }

  function animateConfetti() {
    confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // gravity
      p.vx *= 0.985;
      p.rotation += p.rotSpeed;
      p.opacity -= 0.007;

      if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
        confettiParticles.splice(i, 1);
        continue;
      }

      confCtx.save();
      confCtx.translate(p.x, p.y);
      confCtx.rotate((p.rotation * Math.PI) / 180);
      confCtx.globalAlpha = p.opacity;
      confCtx.fillStyle = p.color;

      if (p.isStar) {
        confCtx.font = `${p.size * 1.5}px serif`;
        confCtx.fillText('✦', -p.size / 2, p.size / 2);
      } else {
        confCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      }

      confCtx.restore();
    }

    if (confettiParticles.length > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      isConfettiRunning = false;
      confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // Wax Seal Splinter Particle Effect
  function createSealParticles() {
    const seal = document.getElementById('main-wax-seal');
    if (!seal) return;
    const rect = seal.getBoundingClientRect();
    for (let i = 0; i < 30; i++) {
      confettiParticles.push({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        size: Math.random() * 5 + 3,
        color: '#942036',
        rotation: Math.random() * 360,
        rotSpeed: 5,
        opacity: 1,
        isStar: false
      });
    }
    if (!isConfettiRunning) {
      isConfettiRunning = true;
      animateConfetti();
    }
  }

  // --------------------------------------------------------------------------
  // 11. AUDIO ENGINE (Music-Box Happy Birthday Melody & Sound Effects)
  // --------------------------------------------------------------------------
  let synthAudioContext = null;
  let isPlayingMusic = false;
  let userMutedMusic = false;
  let videoIsPlaying = false;
  let musicLoopTimeout = null;

  function initSynthAudio() {
    if (!synthAudioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      synthAudioContext = new AudioCtx();
    }
    if (synthAudioContext.state === 'suspended') {
      synthAudioContext.resume();
    }
  }

  // Warm piano / music-box tone with gentle bell overtone
  function playMusicNote(freq, time, duration, gainVal = 0.08) {
    if (!synthAudioContext) return;
    const osc = synthAudioContext.createOscillator();
    const overtone = synthAudioContext.createOscillator();
    const gain = synthAudioContext.createGain();
    const overtoneGain = synthAudioContext.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainVal, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    overtoneGain.gain.setValueAtTime(0.0001, time);
    overtoneGain.gain.exponentialRampToValueAtTime(gainVal * 0.22, time + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.55);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(synthAudioContext.destination);
    overtoneGain.connect(synthAudioContext.destination);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.05);
    overtone.stop(time + duration + 0.05);
  }

  function playTone(freq, time, duration, gainVal = 0.08) {
    if (!synthAudioContext) return;
    const osc = synthAudioContext.createOscillator();
    const gain = synthAudioContext.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(gainVal, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(synthAudioContext.destination);

    osc.start(time);
    osc.stop(time + duration + 0.1);
  }

  // "Happy Birthday to You" in F Major (gentle 3/4 waltz feel)
  // Format: [melodyFreq, durationBeats, optionalBassHarmonyFreq]
  const beat = 0.44;
  const happyBirthdayScore = [
    // Hap-py Birth-day to you
    [261.63, 0.75, null], [261.63, 0.25, null],
    [293.66, 1.0, 174.61], [261.63, 1.0, 220.00], [349.23, 1.0, 261.63], [329.63, 2.0, 196.00],
    // Hap-py Birth-day to you
    [261.63, 0.75, null], [261.63, 0.25, null],
    [293.66, 1.0, 196.00], [261.63, 1.0, 246.94], [392.00, 1.0, 293.66], [349.23, 2.0, 174.61],
    // Hap-py Birth-day dear Niharika
    [261.63, 0.75, null], [261.63, 0.25, null],
    [523.25, 1.0, 174.61], [440.00, 1.0, 220.00], [349.23, 1.0, 261.63], [329.63, 1.0, 233.08], [293.66, 2.0, 196.00],
    // Hap-py Birth-day to you
    [466.16, 0.75, null], [466.16, 0.25, null],
    [440.00, 1.0, 174.61], [349.23, 1.0, 233.08], [392.00, 1.0, 196.00], [349.23, 2.5, 174.61]
  ];

  function scheduleMusicSequence() {
    if (!isPlayingMusic || !synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    let timeOffset = 0.1;

    happyBirthdayScore.forEach(([freq, beats, bassFreq]) => {
      const dur = beats * beat;
      playMusicNote(freq, now + timeOffset, Math.max(dur * 1.15, 0.45), 0.075);
      if (bassFreq) {
        playMusicNote(bassFreq, now + timeOffset, dur * 1.4, 0.035);
      }
      timeOffset += dur;
    });

    musicLoopTimeout = setTimeout(() => {
      if (isPlayingMusic) scheduleMusicSequence();
    }, (timeOffset + 0.6) * 1000);
  }

  function updateMusicUI() {
    if (appBar) appBar.classList.toggle('playing', isPlayingMusic);
    const pBtn = document.getElementById('player-play-btn');
    if (pBtn) pBtn.textContent = isPlayingMusic ? '⏸' : '▶';
  }

  function startMusicIfAllowed() {
    if (currentPage === 4 || isPlayingMusic || userMutedMusic || videoIsPlaying) return;
    initSynthAudio();
    isPlayingMusic = true;
    updateMusicUI();
    scheduleMusicSequence();
  }

  function stopMusic(byUser = false) {
    if (byUser) userMutedMusic = true;
    isPlayingMusic = false;
    clearTimeout(musicLoopTimeout);
    updateMusicUI();
  }

  function toggleMusic() {
    initSynthAudio();
    if (isPlayingMusic) {
      stopMusic(true);
    } else {
      userMutedMusic = false;
      isPlayingMusic = true;
      updateMusicUI();
      scheduleMusicSequence();
    }
  }

  const playerPlayBtn = document.getElementById('player-play-btn');
  if (playerPlayBtn) playerPlayBtn.addEventListener('click', toggleMusic);

  // Attempt to play Happy Birthday music automatically on load
  startMusicIfAllowed();

  // If browser autoplay policy suspended AudioContext, resume immediately on first interaction
  const unlockAudio = () => {
    if (synthAudioContext && synthAudioContext.state === 'suspended') {
      synthAudioContext.resume().then(() => {
        if (!isPlayingMusic && !userMutedMusic && !videoIsPlaying) {
          startMusicIfAllowed();
        }
      });
    } else if (!isPlayingMusic && !userMutedMusic && !videoIsPlaying) {
      startMusicIfAllowed();
    }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(evt => {
    document.addEventListener(evt, unlockAudio, { once: true });
  });

  // Sound Effects
  function playPaperSound() {
    initSynthAudio();
    if (!synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    playTone(160, now, 0.18, 0.03);
    playTone(220, now + 0.05, 0.15, 0.02);
    playTone(320, now + 0.1, 0.1, 0.015);
  }

  function playWaxCrackSound() {
    initSynthAudio();
    if (!synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    playTone(120, now, 0.15, 0.08);
    playTone(240, now + 0.04, 0.12, 0.05);
  }

  function playBlowSound() {
    initSynthAudio();
    if (!synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    playTone(90, now, 0.4, 0.06);
  }

  function playChimeSound() {
    initSynthAudio();
    if (!synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      playTone(freq, now + i * 0.08, 0.6, 0.05);
    });
  }

  function playBirthdayFanfare() {
    initSynthAudio();
    if (!synthAudioContext) return;
    const now = synthAudioContext.currentTime;
    const melody = [
      { f: 523.25, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 587.33, d: 0.4 }, { f: 523.25, d: 0.4 },
      { f: 698.46, d: 0.4 }, { f: 659.25, d: 0.8 }
    ];
    let offset = 0;
    melody.forEach(item => {
      playTone(item.f, now + offset, item.d, 0.08);
      offset += item.d + 0.05;
    });
  }

  // --------------------------------------------------------------------------
  // 12. MODERN <dialog> HELPERS & ACCESSIBILITY
  // --------------------------------------------------------------------------
  function openModal(dialogElem) {
    if (!dialogElem) return;
    dialogElem.showModal();
    // Light dismiss on backdrop click
    dialogElem.addEventListener('click', (e) => {
      const rect = dialogElem.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) dialogElem.close();
    }, { once: true });
  }

  if (dialogCloseBtn) dialogCloseBtn.addEventListener('click', () => letterDialog.close());
  if (dialogDoneBtn) dialogDoneBtn.addEventListener('click', () => letterDialog.close());
  if (memoryCloseBtn) memoryCloseBtn.addEventListener('click', () => memoryDialog.close());
  if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', () => settingsDialog.close());

  // --------------------------------------------------------------------------
  // 13. FULLSCREEN & PERSONALIZATION DIALOG
  // --------------------------------------------------------------------------
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  if (customizeBtn) {
    customizeBtn.addEventListener('click', () => {
      openModal(settingsDialog);
    });
  }

  // Save Settings
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', () => {
      config.name = document.getElementById('cfg-name').value.trim() || 'Niharika';
      config.childhoodName = document.getElementById('cfg-childhood-name').value.trim() || 'Little Niharika';
      config.age = parseInt(document.getElementById('cfg-age').value, 10) || 24;
      config.birthYear = parseInt(document.getElementById('cfg-birth-year').value, 10) || 1995;
      config.date = document.getElementById('cfg-date').value.trim() || 'November 30th';
      config.signoffMonogram = document.getElementById('cfg-signoff-monogram').value.trim() || 'M';
      config.prize1 = document.getElementById('cfg-prize-1').value.trim() || 'Candlelit Dinner';
      config.prize2 = document.getElementById('cfg-prize-2').value.trim() || 'Weekend Getaway';

      localStorage.setItem('keepsake_birthday_cfg', JSON.stringify(config));
      applyConfig();
      settingsDialog.close();
      playChimeSound();
    });
  }

  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener('click', () => {
      config = { ...defaultConfig };
      localStorage.removeItem('keepsake_birthday_cfg');
      applyConfig();
      settingsDialog.close();
    });
  }

  // --------------------------------------------------------------------------
  // 14. PHOTO REPLACEMENT UPLOADER (Local Storage Image Swap)
  // --------------------------------------------------------------------------
  const fileUploader = document.getElementById('file-uploader');
  let currentPhotoTarget = null;

  document.querySelectorAll('.swap-img-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentPhotoTarget = btn.getAttribute('data-target');
      fileUploader.click();
    });
  });

  if (fileUploader) {
    fileUploader.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file && currentPhotoTarget) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          const targetImg = document.getElementById(currentPhotoTarget);
          if (targetImg) targetImg.src = dataUrl;

          if (currentPhotoTarget === 'childhood-img') {
            config.childhoodImg = dataUrl;
            document.getElementById('compare-before-img').src = dataUrl;
          } else if (currentPhotoTarget === 'present-img') {
            config.presentImg = dataUrl;
            document.getElementById('compare-after-img').src = dataUrl;
          } else if (currentPhotoTarget === 'finale-img') {
            config.finaleImg = dataUrl;
          }
          localStorage.setItem('keepsake_birthday_cfg', JSON.stringify(config));
          playChimeSound();
        };
        reader.readAsDataURL(file);
      }
      fileUploader.value = '';
    });
  }

  // Keyboard navigation (Arrow keys)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      goToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      goToPage(currentPage - 1);
    }
  });
});
