export default class DetailPresenter {
  #reportId;
  #view;
  #model;
  #dbModel;

  constructor(reportId, { view, model, dbModel }) {
    this.#reportId = reportId;
    this.#view = view;
    this.#model = model;
    this.#dbModel = dbModel
  }

  async showDetail(id) {
    this.#view.showLoading();

    try {
      const response = await this.#model.getDetailStory(id);
      if (!response.ok || !response.data) {
        this.#view.showError('Gagal memuat detail story.');
        return;
      }

      const story = response.data.story; // sesuai struktur API Dicoding
      this.#view.renderDetail(story);
    } catch (err) {
      this.#view.showError(err.message);
    } finally {
      this.#view.hideLoading();
    }
  }

  async favStory() {
  try {
    if (!this.#model || !this.#model.getDetailStory) {
      throw new Error('Model.getDetailStory tidak tersedia.');
    }

    const response = await this.#model.getDetailStory(this.#reportId);
    console.log('detail response:', response);
    const story = response?.data?.story;
    if (!response || !response.ok || !story) {
      throw new Error('Gagal mengambil detail story untuk disimpan.');
    }

    const idFromApi = story.id ?? story._id ?? story.storyId ?? story.uuid;
    const record = {
      id: idFromApi ?? this.#reportId ?? String(Date.now()),
      ...story,
    };

    if (!this.#dbModel || typeof this.#dbModel.putReport !== 'function') {
      throw new Error('Database model tidak tersedia atau tidak mendukung putReport.');
    }

    await this.#dbModel.putReport(record);
    this.#view?.saveToBookmarkSuccessfully?.('Success to save to bookmark');
  } catch (error) {
    console.error('favstory: error:', error);
    this.#view?.saveToBookmarkFailed?.(error.message ?? 'Failed to save');
  }
}


}
