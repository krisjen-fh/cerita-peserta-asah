export default class AboutPage {
  async render() {
    return `
      <section class="about-page-container" aria-labelledby="about-title">
        <h1 id="about-title">Tentang Dicoding Story</h1>
        <p>
          Cerita Peserta Asah adalah sebuah web tempat anak-anak peserta Asah Led by Dicoding
          dapat menyampaikan aspirasi dan bereksperimen dengan berbagai ide.
        </p>
        <button 
          id="back-to-home-page-button"
          aria-label="Kembali ke halaman beranda"
        >
          Kembali ke Beranda
        </button>
      </section>

    `;
  }

  async afterRender() {
    const backToHomePageButton = document.getElementById("back-to-home-page-button");
    backToHomePageButton.addEventListener('click', () => {
      location.hash=`/`;
    });
  }
}
