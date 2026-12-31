import './style.css';
import { GameEngine } from './game/engine';

const canvasContainer = document.getElementById('canvas-container');
const hudRoot = document.getElementById('hud-root');

if (canvasContainer && hudRoot) {
  const engine = new GameEngine(canvasContainer, hudRoot);
  window.addEventListener('beforeunload', () => engine.dispose());
}
