import routes from '../routes/routes.js';
import { getActiveRoute } from '../routes/url-parser';
import { transitionHelper, isServiceWorkerAvailable } from '../utils/index.js';
import { isCurrentPushSubscriptionAvailable, subscribe, unsubscribe } from '../utils/notication-helper.js';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #deferredPrompt = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;

    this._setupDrawer();
    this._setupInstallPrompt(); 
  }

  _setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#navigationDrawer.classList.remove('open');
      }

      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      })
    });
  }

  async #setupPushNotification() {
    const btn = document.getElementById('subscribe-button');
    if (!btn) return; 
    const fresh = btn.cloneNode(true);
    btn.parentNode.replaceChild(fresh, btn);

    const isSubscribe = await isCurrentPushSubscriptionAvailable();

    fresh.textContent = isSubscribe ? 'Unsubscribe' : 'Subscribe';
    fresh.disabled = false;

    fresh.addEventListener('click', async () => {
      fresh.disabled = true;
      fresh.textContent = 'Processing...';

      try {
        if (await isCurrentPushSubscriptionAvailable()) {
          await unsubscribe();
        } else {
          await subscribe();
        }
      } catch (err) {
        console.error('push action error:', err);
      } finally {
        await this.#setupPushNotification();
      }
    });
  }

  _setupInstallPrompt() {
    const installBtn = document.getElementById('install-button');
    if (!installBtn) return;

    // Simpan event sebelum prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.#deferredPrompt = e;
      installBtn.style.display = 'inline-block'; // tampilkan tombol
    });

    installBtn.addEventListener('click', async () => {
      if (!this.#deferredPrompt) return;

      // tampilkan prompt
      this.#deferredPrompt.prompt();

      // tunggu pilihan user
      const choiceResult = await this.#deferredPrompt.userChoice;
      console.log('User choice:', choiceResult.outcome);

      // reset event
      this.#deferredPrompt = null;
      installBtn.style.display = 'none';
    });
  }

  async renderPage() {
    const url = getActiveRoute();
    const route = routes[url];
    const page = route();
    if (!page) return;

    console.log('halooo, transition helper')
    const transition = transitionHelper({
      updateDOM: async () => {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
      },
    });
    transition.ready.catch(console.error);
    transition.updateCallbackDone.then(() => {
      scrollTo({ top: 0, behavior: 'instant' });  
      if (isServiceWorkerAvailable()) {
        this.#setupPushNotification();
      }  
    });
  }
}

export default App;