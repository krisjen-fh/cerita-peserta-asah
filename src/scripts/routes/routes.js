import HomePage from '../pages/home/home-page.js';
import AboutPage from '../pages/about/about-page.js';
import LoginPage from '../pages/auth/login/login-page.js';
import LogoutPage from '../pages/auth/logout/logout-page.js';
import RegisterPage from '../pages/auth/register/register-page.js';
import AddStoryPage from '../pages/addStory/addStory-page.js';
import { checkAuthenticatedRoute, checkUnauthenticatedRouteOnly } from '../utils/auth.js';
import DetailPage from '../pages/detailPage/detailStoryPage.js';

const routes = {
  '/login': () => checkUnauthenticatedRouteOnly(new LoginPage()),
  '/register': () => checkUnauthenticatedRouteOnly(new RegisterPage()),
  '/logout': () => checkUnauthenticatedRouteOnly(new LogoutPage()),
  
  '/': () => checkAuthenticatedRoute(new HomePage()),
  '/about': () => checkAuthenticatedRoute(new AboutPage()),
  '/stories': () => checkAuthenticatedRoute(new AddStoryPage()),
  '/stories/:id': () => checkAuthenticatedRoute(new DetailPage()),
};

export default routes;
