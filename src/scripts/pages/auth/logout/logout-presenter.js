export default class LogoutPresenter {
  #view;
  #model;
  #authModel;

  constructor({ view, model, authModel }) {
    this.#view = view;
    this.#model = model;
    this.#authModel = authModel;
  }

  async loggingOut() {
    this.#view.showSubmitLoadingButton();
    try {
      if (this.#model && typeof this.#model.getLogout === 'function') {
        await this.#model.getLogout();
      } else {
        localStorage.removeItem('authToken');
      }

      this.#authModel.removeAccessToken?.(); 
      this.#view.logoutSuccessfully('Logout berhasil');
    } catch (error) {
      console.error('loggingOut: error:', error);
      this.#view.logoutFailed(error.message);
    } finally {
      this.#view.hideSubmitLoadingButton();
    }
  }

  async cancelLoggingOut() {
    try {
      this.#view.navigateToHome();
    } catch (error) {
      console.error('cancelLoggingOut: error:', error);
      this.#view.logoutFailed(error.message);
    }
  }
}
