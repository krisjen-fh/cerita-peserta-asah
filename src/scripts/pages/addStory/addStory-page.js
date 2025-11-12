import AddStoryPresenter from './addStory-presenter.js';
import * as StoryAPI from '../../data/api.js';
import { generateLoaderAbsoluteTemplate } from '../../template.js';

export default class AddStoryPage {
  #presenter = null;
  #map = null;
  #marker = null;

  async render() {
    return `
      <section class="container addstory-container">
        <h1>Tambah Story Baru</h1>

        <form id="add-story-form" enctype="multipart/form-data">
          <div class="form-control">
            <label for="description-input">Deskripsi</label>
            <textarea id="description-input" name="description" placeholder="Masukkan deskripsi" required></textarea>
          </div>

          <div class="form-control">
            <label for="photo-input">Upload Foto (max 1MB)</label>
            <input id="photo-input" name="photo" type="file" accept="image/*" required />
          </div>

          <div class="form-control">
            <label>Pilih Lokasi di Peta (opsional)</label>
            <div id="map" style="height: 320px; border-radius: 8px; overflow: hidden; margin-top: 8px;"></div>
            <p class="hint">Klik di peta untuk memilih lokasi. Lokasi akan terisi otomatis.</p>
          </div>

          <input id="lat-input" name="lat" type="hidden" />
          <input id="lon-input" name="lon" type="hidden" />

          <div class="form-buttons">
            <button type="submit" class="btn">Tambahkan Cerita</button>
            <button type="button" class="btn btn-outline">Batalkan</button>
          </div>
        </form>

        <div id="form-loading-container"></div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new AddStoryPresenter({
      view: this,
      model: StoryAPI,
    });

    this.#setupMap();
    this.#setupForm();
  }

  #setupMap() {
    this.#map = L.map('map').setView([-2.548926, 118.0148634], 11); 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 5,
    }).addTo(this.#map);

    this.#map.on('click', (e) => {
      const { lat, lng } = e.latlng;

      if (this.#marker) this.#map.removeLayer(this.#marker);
      this.#marker = L.marker([lat, lng]).addTo(this.#map);

      document.getElementById('lat-input').value = lat;
      document.getElementById('lon-input').value = lng;
    });
  }

  #setupForm() {
    const form = document.getElementById('add-story-form');
    const cancelButtonForm = form.querySelector('button[type="button"]');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const fileInput = document.getElementById('photo-input');
      const file = fileInput.files[0];
      if (!file) return this.addStoryFailed('Harap pilih file foto.');

      const maxBytes = 1 * 1024 * 1024;
      if (file.size > maxBytes) {
        return this.addStoryFailed('Foto terlalu besar. Maksimum 1MB.');
      }

      const formData = new FormData();
      formData.append('description', document.getElementById('description-input').value);
      formData.append('photo', file);

      const lat = document.getElementById('lat-input').value;
      const lon = document.getElementById('lon-input').value;
      if (lat) formData.append('lat', lat);
      if (lon) formData.append('lon', lon);

      await this.#presenter.addStory(formData);
    });

    cancelButtonForm.addEventListener('click', () => {
      const confirmCancel = confirm('Apakah Anda yakin ingin membatalkan penambahan story?');
      if (confirmCancel) {
        location.hash = '/';
      }
    });
  }

  showLoading() {
    document.getElementById('form-loading-container').innerHTML = generateLoaderAbsoluteTemplate();
  }

  hideLoading() {
    document.getElementById('form-loading-container').innerHTML = '';
  }

  addStorySuccess(message) {
    alert(message || 'Story berhasil ditambahkan');
    location.hash = '/';
  }

  addStoryFailed(message) {
    alert(`Gagal menambahkan story: ${message}`);
  }
}
