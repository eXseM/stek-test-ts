import { App } from './app';
import './styles/styles.css';

document.addEventListener('DOMContentLoaded', () => {
  const appContainer = document.getElementById('app');
  if (appContainer) {
    new App(appContainer);
  }
});