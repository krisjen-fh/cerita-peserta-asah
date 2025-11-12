import * as dicodingStory from '../../../data/api.js';
import * as AuthModel from '../../../utils/auth.js';
import LogoutPresenter from './logout-presenter.js';

export default class LogoutPage {
  #presenter;

  async render() {
    return `
      <section class="logout-container">
        <div class="logout-form-container">
          <h1 class="logout__title">Keluar akun</h1>
          <h2>Apakah anda yakin ingin keluar?</h2>
          <div class="actions">
            <div id="submit-button-container">
              <button id="logout-button-yes" class="logout-button" type="button">Ya, saya ingin keluar</button>
              <button id="logout-button-no" class="logout-button" type="button">Kembali ke Beranda</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new LogoutPresenter({
      view: this,
      model: dicodingStory,
      authModel: AuthModel,
    });

    document.getElementById('logout-button-yes')
      .addEventListener('click', () => this.#presenter.loggingOut());

    document.getElementById('logout-button-no')
      .addEventListener('click', () => this.#presenter.cancelLoggingOut());
  }

  logoutSuccessfully(message) {
    alert(message);
    location.hash = '/login';
  }

  logoutFailed(message) {
    alert('Logout gagal: ' + message);
  }

  navigateToHome() {
    location.hash = '/';
  }

  showSubmitLoadingButton() {
    document.getElementById('submit-button-container').innerHTML = `
      <button class="btn" type="button" disabled>
        <i class="fas fa-spinner loader-button"></i> Memproses...
      </button>
    `;
  }

  hideSubmitLoadingButton() {
    document.getElementById('submit-button-container').innerHTML = `
      <button id="logout-button-yes" class="logout-button" type="button">Ya, saya ingin keluar</button>
    `;
    document.getElementById('logout-button-yes')
      .addEventListener('click', () => this.#presenter.loggingOut());
  }
}
