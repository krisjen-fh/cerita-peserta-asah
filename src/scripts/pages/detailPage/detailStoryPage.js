import { showFormattedDate } from '../../utils/index.js';
import DetailPresenter from './detailStoryPresenter.js';
import { getDetailStory } from '../../data/api.js';
import Database from '../../database.js';

export default class DetailPage {
  #presenter;
  constructor(id) {
    this.id = id;
  }
  async render() {
    return `
      <section class="detail-page">
        <div id="detail-container" class="detail-container"></div>
        <div id="loading" class="loading" style="display:none;">Loading...</div>
      </section>
    `;
  }

  async afterRender() {
    const detailContainer = document.getElementById('detail-container');
    const hash = window.location.hash;
    const storyId = hash.split('/stories/')[1]; 

    if (!storyId) {
      detailContainer.innerHTML = `<p>Story ID tidak ditemukan.</p>`;
      return;
    }

    this.#presenter = new DetailPresenter(
      storyId,
      {
      view: this,
      model: { getDetailStory },
      dbModel: Database,
    });

    await this.#presenter.showDetail(storyId);
  }

  showLoading() {
    document.getElementById('loading').style.display = 'block';
  }

  hideLoading() {
    document.getElementById('loading').style.display = 'none';
  }

  showError(message) {
    const container = document.getElementById('detail-container');
    container.innerHTML = `<p class="error"> ${message}</p>`;
  }

  saveToBookmarkSuccessfully(message) {
    console.log(message);
  }

  saveToBookmarkFailed(message) {
    alert(message);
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

  async renderDetail(story) {
    const container = document.getElementById('detail-container');
    container.innerHTML = `

      <div class="story-detail">
        <h2>${story.name}</h2>
        <img src="${story.photoUrl}" alt="${story.name}" class="story-detail-photo"/>
        <button id="favorite-button">Favorite</button>
        <div class="detail-word-story">
          <p>${story.description}</p>
          <small>📅 ${showFormattedDate(story.createdAt, 'id-ID')}</small><br>
        </div>
        <button id="back-to-home-page-button">Back</button>
      </div>
    `;

    const backToHomePage = document.getElementById('back-to-home-page-button');
    const favStory = document.getElementById('favorite-button');

    backToHomePage.addEventListener('click', () => {
      location.hash = `/`;
    });

    favStory.addEventListener('click', async () => {
      const isFavorite = await Database.getReport(story.id);

      if (isFavorite) {
        await Database.deleteReport(story.id);
        favStory.textContent = 'Favorite';
        alert('Cerita berhasil dihapus dari favorite.');
      } else {
        await this.#presenter.favStory();
        favStory.textContent = 'Unfavorite';
        alert('Cerita berhasil ditambahakan ke favorite.');
      }
    });

    try {
      await this._ensureLeaflet();
      const lat = story.lat ?? story.latitude ?? story.location?.lat ?? null;
      const lon = story.lon ?? story.longitude ?? story.location?.lon ?? null;

      const mapEl = document.getElementById('detail-map');
      if (!mapEl) return;

      // create map centered on coords or default center
      const defaultCenter = [0, 0];
      const map = L.map(mapEl).setView(lat != null && lon != null ? [lat, lon] : defaultCenter, lat != null && lon != null ? 13 : 2);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      if (lat != null && lon != null) {
        const marker = L.marker([lat, lon]).addTo(map);
        const popupHtml = `
          <div style="min-width:160px">
            <strong>${(story.name) ? escapeHtml(story.name) : 'No name'}</strong>
            <div style="margin-top:6px">${escapeHtml(story.description ?? '')}</div>
            <div style="margin-top:8px; font-size:12px; color:#6b7280">${escapeHtml(showFormattedDate(story.createdAt) ?? '')}</div>
            <div style="margin-top:8px"><a href="#/stories/${story.id}">Lihat detail</a></div>
          </div>
        `;
        marker.bindPopup(popupHtml).openPopup();
        // ensure view nicely framed
        map.setView([lat, lon], 14);
      }
    } catch (err) {
      // jika gagal load leaflet atau error lain, jangan crash — tampilkan console
      console.error('Gagal inisialisasi peta detail:', err);
    }

  }  
};