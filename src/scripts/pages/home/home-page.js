import HomePresenter from './home-presenter.js';
import * as StoryAPI from '../../data/api.js';
import { generateLoaderAbsoluteTemplate } from '../../template.js'; 
import { showFormattedDate, escapeHtml, truncate } from '../../utils/index.js';
import Database from '../../database.js';

export default class HomePage {
  #presenter = null;
  #map = null;
  #markers = [];
  #stories = []; 

  async render() {
    return `
      <section class="container">
        <h1>Cerita di Dicoding</h1>
        <div class="stories-grid">
          <div class="map-wrapper">
            <div id="map" aria-label="Peta cerita"></div>
          </div>
          <div class="stories-panel">
            <div class="panel-cta">
              <h2>Kuy, liat apa saja cerita dari teman-teman kita!</h2>
              <div id="show-favorite-stories">
                <button id="favorite-stories">Tampilkan Favorite</button>
              </div>               
              <div id="stories-container">
                <div id="stories-list"></div>
                <div id="stories-list-loading-container"></div>
              </div>
              <div class="form-buttons">
                <span id="submit-button-container">
                  <button id="open-add-story" class="btn" type="button">Tambahkan Cerita</button>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new HomePresenter({
      view: this,
      model: StoryAPI,
      dbModel: Database,
    });

    this.addStoryButton();
    await this._ensureLeaflet();
    this._initMap();
    await this.#presenter.showStories();

    let showingFav = false;
    const favBtn = document.getElementById('favorite-stories');
    if (favBtn) {
      favBtn.addEventListener('click', async () => {
        showingFav = !showingFav;
        if (showingFav) {
          favBtn.textContent = 'Tampilkan Semua';
          await this.#presenter.showFavoriteStories();
        } else {
          favBtn.textContent = 'Tampilkan Favorite';
          await this.#presenter.showStories();
        }
      });
    }
  }

  async _ensureLeaflet() {
    if (!document.querySelector('link[data-leaflet]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.setAttribute('data-leaflet', 'true');
      document.head.appendChild(link);
    }
    if (!window.L) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = resolve;
        s.onerror = reject;
        document.body.appendChild(s);
      });
    }
  }

  _initMap() {
    if (this.#map) return;
    const defaultCenter = [0, 0];

    this.#map = L.map('map', {
      center: defaultCenter,
      zoom: 8,
      minZoom: 2,
      maxZoom: 18,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.#map);
  }

  _clearMarkers() {
    this.#markers.forEach((m) => this.#map.removeLayer(m));
    this.#markers = [];
  }

  _fitMapToMarkers() {
    if (this.#markers.length === 0) {
      this.#map.setView([0, 0], 2);
      return;
    }
    const group = new L.featureGroup(this.#markers);
    this.#map.fitBounds(group.getBounds().pad(0.25));
  }

  _addMarkerForStory(story) {
    const lat = story.lat ?? story.latitude ?? story.location?.lat;
    const lon = story.lon ?? story.longitude ?? story.location?.lon;

    if (lat === undefined || lon === undefined || lat === null || lon === null) return null;

    const marker = L.marker([lat, lon]).addTo(this.#map);
    const popupHtml = `
      <div style="min-width:180px">
        <strong>${escapeHtml(story.name ?? 'No name')}</strong>
        <div style="margin-top:6px">${escapeHtml(story.description ?? '')}</div>
        <div style="margin-top:8px; font-size:12px; color:#6b7280">${escapeHtml(showFormattedDate(story.createdAt) ?? '')}</div>
        <div style="margin-top:8px"><a href="#/stories/${story.id}">Lihat detail</a></div>
      </div>
    `;
    marker.bindPopup(popupHtml);
    this.#markers.push(marker);
    return marker;
  }

  addStoryButton() {
    const btn = document.getElementById('open-add-story');
    if (btn) {
      console.log('button clicked!');
      btn.addEventListener('click', () => {
        location.hash = '/stories';
      });
    }
  }

  goToDetailPage(storyId) {
    location.hash=`#/stories/${storyId}`;
  }

  populateStoriesList(message, stories) {
    this.#stories = Array.isArray(stories) ? stories : [];

    if (!stories || stories.length === 0) {
      this.populateStoriesListEmpty();
      this._clearMarkers();
      this._fitMapToMarkers();
      return;
    }
    const html = stories.reduce((acc, story) => {
      const lat = story.lat ?? story.latitude ?? story.location?.lat ?? '';
      const lon = story.lon ?? story.longitude ?? story.location?.lon ?? '';

      return (
        acc +
        `
        <div class="story-item" data-id="${story.id}" data-lat="${lat}" data-lon="${lon}">
          <img src="${story.photoUrl ?? ''}" alt="${escapeHtml(story.name ?? '')}" class="story-image"/>
          <div style="flex:1">
            <h3>${escapeHtml(story.name ?? 'Untitled')}</h3>
            <p>${escapeHtml(truncate(story.description ?? '', 90))}</p>
            <p style="font-size:12px;color:#9ca3af;margin-top:4px">${escapeHtml(showFormattedDate(story.createdAt) ?? '')}</p>
          </div>
        </div>
      `
      );
    }, '');

    const container = document.getElementById('stories-list');
    if (container) container.innerHTML = html;

    this._clearMarkers();
    this.#stories.forEach((s) => this._addMarkerForStory(s));
    this._fitMapToMarkers();

    document.querySelectorAll('#stories-list .story-item').forEach((el) => {
      el.addEventListener('click', (e) => {
        const id = el.dataset.id;
        const lat = parseFloat(el.dataset.lat);
        const lon = parseFloat(el.dataset.lon);
        if (!isNaN(lat) && !isNaN(lon) && this.#map) {
          this.#map.setView([lat, lon], 14, { animate: true });
          const found = this.#markers.find((m) => {
            const p = m.getLatLng();
            return Math.abs(p.lat - lat) < 0.000001 && Math.abs(p.lng - lon) < 0.000001;
          });
          if (found) found.openPopup();
        } else {
          location.hash = `#/stories/${id}`;
        }
      });

      el.addEventListener('dblclick', () => {
        const id = el.dataset.id;
        this.goToDetailPage(id);
      });
    });
  }

  populateStoriesListEmpty() {
    const container = document.getElementById('stories-list');
    if (container) container.innerHTML = '<p class="empty-message">Tidak ada story yang tersedia</p>';
  }

  populateFavStoriesListEmpty() {
    const container = document.getElementById('stories-list');
    if (container) container.innerHTML = '<p class="empty-message">Tidak ada story favorite yang tersedia</p>';
  }

  populateStoriesListError(message) {
    const container = document.getElementById('stories-list');
    if (container) container.innerHTML = `<p>Terjadi error: ${message}</p>`;
  }

  showLoading() {
    const container = document.getElementById('stories-list-loading-container');
    if (container) container.innerHTML = generateLoaderAbsoluteTemplate();
  }

  hideLoading() {
    const container = document.getElementById('stories-list-loading-container');
    if (container) container.innerHTML = '';
  }

  async initialMap() {
    if (!this.#map) {
      await this._ensureLeaflet();
      this._initMap();
    }
  }
}