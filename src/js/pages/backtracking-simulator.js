import { SimulatorApp } from '../core/simulator-app.js';
import { backtrackingModule } from '../modules/backtracking/backtracking-module.js';

const app = new SimulatorApp(backtrackingModule);
app.start();
