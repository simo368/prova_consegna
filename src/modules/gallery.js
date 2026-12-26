import { PHOTOS, makeFallbackSVG } from '../data/photos.js';
import { TIMELINE_CHAPTERS } from '../config/event.js';
import { getState, setState, subscribe, toggleFavoriteId } from '../state/store.js';
import { playShutter, playTick } from '../services/audio.js';

/**
 * Multi-View Gallery (Editorial / Contact Grid / Index Table),
 * Scrubbable Matchday Timeline, Filter Bar, 3D Tilt & Text Scramble.
 */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/&#*';

function scrambleText(el, finalText, duration = 320) {
  if (!el) return;
  if (el._scrambleTimer) clearInterval(el._scrambleTimer);

  let frame = 0;
  const totalFrames = Math.max(8, Math.round(duration / 28));
  el._scrambleTimer = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    const out = finalText
      .split('')
      .map((ch, idx) => {
        if (ch === ' ') return ' ';
        if (idx < finalText.length * progress) return ch;
        return SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
      })
      .join('');

    el.textContent = out;
    if (frame >= totalFrames) {
      clearInterval(el._scrambleTimer);
      el._scrambleTimer = null;
      el.textContent = finalText;
    }
  }, 28);
}

function getFilteredPhotos(state) {
  return PHOTOS.filter((photo) => {
    const matchCategory = state.activeFilter === 'all' || photo.category.includes(state.activeFilter);
    const matchChapter = state.activeChapter === 'all' || photo.chapter === state.activeChapter;
    return matchCategory && matchChapter;
  });
}

function createCardHTML(photo, extraClass = '', favoritesSet) {
  const isSelected = favoritesSet.has(photo.id);
  const toneClass = photo.isHero ? 'is-hero' : photo.isMono ? 'is-mono' : 'is-secondary';

  return `
    <article
      data-id="${photo.id}"
      data-cursor="VIEW"
      tabindex="0"
      role="button"
      aria-label="Apri ${photo.title} (${photo.frame})"
      class="photo-card curtain-reveal ${toneClass} ${isSelected ? 'is-selected' : ''} ${extraClass}"
    >
      <img src="${photo.url}" alt="${photo.title}" loading="lazy" data-fallback-label="${photo.code}" />
      <div class="photo-card-scrim"></div>

      <span class="vf-bracket vf-tl" aria-hidden="true"></span>
      <span class="vf-bracket vf-tr" aria-hidden="true"></span>
      <span class="vf-bracket vf-bl" aria-hidden="true"></span>
      <span class="vf-bracket vf-br" aria-hidden="true"></span>

      <div class="card-tape-wrap">
        <span class="gallery-tape card-label-text" data-final="${photo.code}">${photo.code}</span>
      </div>

      <button
        type="button"
        data-fav-id="${photo.id}"
        data-cursor="SELECT"
        aria-label="${isSelected ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}"
        aria-pressed="${isSelected}"
        class="fav-toggle"
      >
        ${isSelected ? '[ ✓ ]' : '[ + ]'}
      </button>

      <div class="card-exif-hud">
        <span class="card-exif-focal">${photo.focal}</span>
        <span class="card-exif-frame">${photo.frame}</span>
      </div>
    </article>
  `;
}

export function initGallery({ pointer, onOpenLightbox }) {
  const showcaseGrid = document.getElementById('showcaseGrid');
  const archiveGrid = document.getElementById('archiveGrid');
  const indexViewContainer = document.getElementById('indexViewContainer');
  const indexRowsBody = document.getElementById('indexRowsBody');
  const indexPreview = document.getElementById('indexPreview');
  const indexPreviewImg = document.getElementById('indexPreviewImg');
  const activeFilterNotice = document.getElementById('activeFilterNotice');
  const activeFilterLabel = document.getElementById('activeFilterLabel');
  const timelineProgress = document.getElementById('timelineProgress');
  const timelineTooltip = document.getElementById('timelineTooltip');
  const timelineTooltipImg = document.getElementById('timelineTooltipImg');
  const timelineTooltipLabel = document.getElementById('timelineTooltipLabel');

  let curtainObserver = null;
  let shutterTimer = null;

  function observeCurtains() {
    if (curtainObserver) curtainObserver.disconnect();
    curtainObserver = new IntersectionObserver(
      (entries) => {
        let staggerIdx = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.setProperty('--reveal-delay', `${Math.min(staggerIdx * 110, 550)}ms`);
            el.classList.add('is-revealed', 'in-focus');
            curtainObserver.unobserve(el);
            staggerIdx++;
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    document.querySelectorAll('.curtain-reveal').forEach((el) => curtainObserver.observe(el));
  }

  function bindCardInteractions() {
    document.querySelectorAll('.photo-card').forEach((card) => {
      const img = card.querySelector('img');
      const id = Number(card.dataset.id);

      if (img) {
        img.addEventListener(
          'error',
          () => {
            img.src = makeFallbackSVG(img.dataset.fallbackLabel);
          },
          { once: true }
        );
      }

      const activateCard = () => {
        if (getState().favoritesMode) {
          toggleFavoriteId(id);
        } else {
          onOpenLightbox(id);
        }
      };

      card.addEventListener('click', (e) => {
        if (e.target.closest('.fav-toggle')) return;
        activateCard();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('.fav-toggle')) return;
          e.preventDefault();
          activateCard();
        }
      });

      if (pointer.enabled) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          card.style.setProperty('--mx', `${px * 100}%`);
          card.style.setProperty('--my', `${py * 100}%`);

          const rx = (0.5 - py) * 5;
          const ry = (px - 0.5) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
          if (img) {
            img.style.transform = `scale(1.055) translate3d(${(0.5 - px) * 8}px, ${(0.5 - py) * 8}px, 0)`;
          }
        });

        card.addEventListener('mouseenter', () => {
          const labelEl = card.querySelector('.card-label-text');
          if (labelEl) scrambleText(labelEl, labelEl.dataset.final, 320);
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          if (img) img.style.transform = '';
        });
      }
    });

    document.querySelectorAll('.fav-toggle').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavoriteId(Number(btn.dataset.favId));
      });
    });
  }

  function renderGallery(withShutter = false) {
    const state = getState();
    const list = getFilteredPhotos(state);
    const unfiltered = state.activeFilter === 'all' && state.activeChapter === 'all';

    if (activeFilterNotice && activeFilterLabel) {
      if (unfiltered) {
        activeFilterNotice.classList.add('is-hidden');
      } else {
        activeFilterNotice.classList.remove('is-hidden');
        const chapterSuffix = state.activeChapter !== 'all' ? ` · ${state.activeChapter}'` : '';
        activeFilterLabel.textContent = `MOSTRANDO: ${state.activeFilter.toUpperCase()}${chapterSuffix} (${list.length} SCATTI)`;
      }
    }

    const executeRender = () => {
      if (state.activeView === 'index') {
        showcaseGrid.classList.add('is-hidden');
        archiveGrid.classList.add('is-hidden');
        indexViewContainer.classList.remove('is-hidden');

        if (list.length === 0) {
          indexRowsBody.innerHTML = `<div class="gallery-empty">NESSUNO SCATTO DISPONIBILE PER QUESTO FILTRO</div>`;
          return;
        }

        indexRowsBody.innerHTML = list
          .map(
            (p) => `
            <div data-id="${p.id}" data-cursor="OPEN" tabindex="0" role="button" class="index-row">
              <div class="index-col-frame">${p.frame}</div>
              <div class="index-col-title">${p.title}</div>
              <div class="index-col-min">${p.min}</div>
              <div class="index-col-focal">${p.focal}</div>
              <div class="index-col-ts">${p.ts}</div>
            </div>
          `
          )
          .join('');

        indexRowsBody.querySelectorAll('.index-row').forEach((row) => {
          const id = Number(row.dataset.id);
          const photo = PHOTOS.find((item) => item.id === id);

          if (pointer.enabled && indexPreview && indexPreviewImg && photo) {
            row.addEventListener('mouseenter', () => {
              indexPreviewImg.src = photo.url;
              indexPreviewImg.onerror = () => {
                indexPreviewImg.src = makeFallbackSVG(photo.code);
              };
              indexPreview.classList.add('is-visible');
            });
            row.addEventListener('mouseleave', () => {
              indexPreview.classList.remove('is-visible');
            });
          }

          const openRow = () => {
            if (indexPreview) indexPreview.classList.remove('is-visible');
            onOpenLightbox(id);
          };

          row.addEventListener('click', openRow);
          row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openRow();
            }
          });
        });
      } else {
        indexViewContainer.classList.add('is-hidden');
        showcaseGrid.classList.remove('is-hidden');

        if (list.length === 0) {
          showcaseGrid.className = 'showcase-grid--filtered';
          showcaseGrid.innerHTML = `<div class="gallery-empty">NESSUNO SCATTO DISPONIBILE PER QUESTO FILTRO</div>`;
          archiveGrid.classList.add('is-hidden');
        } else if (state.activeView === 'editorial' && unfiltered) {
          showcaseGrid.className = 'showcase-grid';
          showcaseGrid.innerHTML = `
            ${createCardHTML(PHOTOS[0], 'photo-card--editorial-hero', state.favorites)}
            ${createCardHTML(PHOTOS[1], 'photo-card--editorial-sub', state.favorites)}
            ${createCardHTML(PHOTOS[2], 'photo-card--editorial-sub', state.favorites)}
            ${createCardHTML(PHOTOS[3], 'photo-card--editorial-sub', state.favorites)}
            ${createCardHTML(PHOTOS[4], 'photo-card--editorial-sub', state.favorites)}
          `;
          archiveGrid.classList.remove('is-hidden');
          archiveGrid.innerHTML = PHOTOS.slice(5)
            .map((p) => createCardHTML(p, '', state.favorites))
            .join('');
        } else if (state.activeView === 'grid') {
          showcaseGrid.className = 'showcase-grid showcase-grid--contact';
          showcaseGrid.innerHTML = list.map((p) => createCardHTML(p, '', state.favorites)).join('');
          archiveGrid.classList.add('is-hidden');
        } else {
          showcaseGrid.className = 'showcase-grid showcase-grid--filtered';
          showcaseGrid.innerHTML = list.map((p) => createCardHTML(p, '', state.favorites)).join('');
          archiveGrid.classList.add('is-hidden');
        }

        bindCardInteractions();
        observeCurtains();
      }

      if (withShutter) {
        showcaseGrid.classList.add('shutter-blink-enter');
        indexViewContainer.classList.add('shutter-blink-enter');
        setTimeout(() => {
          showcaseGrid.classList.remove('shutter-blink-enter');
          indexViewContainer.classList.remove('shutter-blink-enter');
        }, 640);
      }
    };

    if (withShutter) {
      clearTimeout(shutterTimer);
      playShutter();
      showcaseGrid.classList.add('shutter-blink-exit');
      indexViewContainer.classList.add('shutter-blink-exit');
      shutterTimer = setTimeout(() => {
        showcaseGrid.classList.remove('shutter-blink-exit');
        indexViewContainer.classList.remove('shutter-blink-exit');
        executeRender();
      }, 230);
    } else {
      executeRender();
    }
  }

  function syncToolbarUI() {
    const state = getState();

    document.querySelectorAll('.filter-link').forEach((btn) => {
      const active = btn.dataset.filter === state.activeFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('.view-btn').forEach((btn) => {
      const active = btn.dataset.view === state.activeView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const activeChapterCfg =
      TIMELINE_CHAPTERS.find((c) => c.id === state.activeChapter) || TIMELINE_CHAPTERS[0];
    if (timelineProgress) {
      timelineProgress.style.width = `${activeChapterCfg.progress}%`;
    }
    document.querySelectorAll('.timeline-btn').forEach((btn) => {
      const active = btn.dataset.chapter === state.activeChapter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  // Bind filter controls
  document.querySelectorAll('.filter-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState({ activeFilter: btn.dataset.filter });
    });
  });

  // Bind view switcher
  document.querySelectorAll('.view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState({ activeView: btn.dataset.view });
    });
  });

  // Reset filters button
  const resetBtn = document.getElementById('resetFiltersBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      setState({ activeFilter: 'all', activeChapter: 'all' });
    });
  }

  // Timeline scrub buttons + smart viewport-clamped hover tooltip
  document.querySelectorAll('.timeline-btn').forEach((btn) => {
    if (pointer.enabled && timelineTooltip && timelineTooltipImg && timelineTooltipLabel) {
      btn.addEventListener('mouseenter', () => {
        const photo = PHOTOS[Number(btn.dataset.thumb)] || PHOTOS[0];
        timelineTooltipImg.src = photo.url;
        timelineTooltipImg.onerror = () => {
          timelineTooltipImg.src = makeFallbackSVG(photo.code);
        };
        timelineTooltipLabel.textContent = btn.textContent.trim();

        const rect = btn.getBoundingClientRect();
        const tooltipWidth = 144;
        const tooltipHeight = 128;
        const left = Math.max(12, Math.min(window.innerWidth - tooltipWidth - 12, rect.left + rect.width / 2 - tooltipWidth / 2));
        // Flip tooltip below the node if stuck near top of viewport
        const top = rect.top > tooltipHeight + 24 ? rect.top - tooltipHeight - 10 : rect.bottom + 10;

        timelineTooltip.style.left = `${left}px`;
        timelineTooltip.style.top = `${top}px`;
        timelineTooltip.classList.remove('is-hidden');
      });

      btn.addEventListener('mouseleave', () => {
        timelineTooltip.classList.add('is-hidden');
      });
    }

    btn.addEventListener('click', () => {
      playTick(220);
      setState({ activeChapter: btn.dataset.chapter });
    });
  });

  // Subscribe to filter/chapter/view changes
  subscribe(['activeFilter', 'activeChapter', 'activeView'], () => {
    syncToolbarUI();
    renderGallery(true);
  });

  // Sync favorite badges without re-rendering grid
  subscribe('favorites', (state) => {
    document.querySelectorAll('.photo-card').forEach((card) => {
      const id = Number(card.dataset.id);
      const isSelected = state.favorites.has(id);
      card.classList.toggle('is-selected', isSelected);
      const btn = card.querySelector('.fav-toggle');
      if (btn) {
        btn.textContent = isSelected ? '[ ✓ ]' : '[ + ]';
        btn.setAttribute('aria-pressed', String(isSelected));
      }
    });
  });

  syncToolbarUI();
  renderGallery(false);
}
