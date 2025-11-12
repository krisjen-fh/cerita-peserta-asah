export default class AddStoryPresenter {
  #view;
  #model
  constructor({ view, model }) {
    this.#view = view;
    this.#model = model; 
  }

  async addStory(formData) {
    try {
      this.#view.showLoading();
      const res = await this.#model.addStory(formData);
      this.#view.hideLoading();

      if (res && res.ok) {
        const message = res.data?.message || 'Story berhasil ditambahkan';
        this.#view.addStorySuccess(message);

        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready;
          registration.showNotification('Story baru berhasil ditambahkan!', {
            body: 'Cek di halaman utama untuk melihat cerita terbaru!',
          });
        }
      } else {
        const msg =
          res?.data?.message ||
          `Terjadi kesalahan. Kode status: ${res?.status ?? 'unknown'}`;
        this.#view.addStoryFailed(msg);
      }
    } catch (err) {
      this.#view.hideLoading();
      this.#view.addStoryFailed(err.message || 'Terjadi error jaringan');
    }
  }

  async notifyMe() {
    try {
      const response = await this.#model.sendReportToMeViaNotification;
      
      if (!response.ok) {
        console.error('notifyMe: response: ', response);
        return;
      }

      console.log('notifyMe: ', response.message);
    } catch (error) {
      console.error('notifyMe: error: ', error);
    }
  }
}
