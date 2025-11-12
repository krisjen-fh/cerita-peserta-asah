export default class HomePresenter {
  #reportId;
  #view;
  #model;
  #dbModel;

  constructor({ view, model, reportId, dbModel } = {}) {
    this.#view = view;
    this.#model = model;
    this.#reportId = reportId;
    this.#dbModel = dbModel;
  }


  async showStories() {
    this.#view.showLoading();
    try {
      const response = await this.#model.getAllStories();
      if (!response.ok) {
        this.#view.populateStoriesListError(response.data?.message || 'Gagal memuat data');
        return;
      }

      const stories = response.data?.listStory || [];
      console.log('stories:', stories);
      this.#view.populateStoriesList('', stories);


      console.log('stories', stories)
      this.#view.populateStoriesList(response.message, stories);
      await this.#view.initialMap();
    } catch (err) {
      this.#view.populateStoriesListError(err.message);
    } finally {
      this.#view.hideLoading();
    }
  }

  async notifyMe() {
    try {
      const response = await this.#model.sendReportToMeNotification(this.#reportId);
      
      if (!response.ok) {
        console.error('notifyMe: response: ', response);
        return;
      }

      console.log('notifyMe:', response.message);
    } catch (error) {
      console.error('notifyMe: error:', error);
    }
  }

  async notifyMe() {
    new Notification('Story baru ditambahkan!', {
      body: 'Yuk, lihat cerita terbaru dari teman-temanmu!',
    });
  }

  async showFavoriteStories() {
    this.#view.showLoading()
    const favs = await this.#dbModel.getAllReports()
    if (!favs) {
      this.#view.populateFavStoriesListEmpty();
    } else {
      this.#view.populateStoriesList('', favs);
    }
    this.#view.hideLoading();
  }
}