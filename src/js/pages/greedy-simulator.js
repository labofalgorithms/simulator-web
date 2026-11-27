import { SimulatorApp } from '../core/simulator-app.js';
import { greedyModule } from '../modules/greedy/greedy-module.js';

const app = new SimulatorApp(greedyModule);
app.start();
