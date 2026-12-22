import { SimulatorApp } from '../core/simulator-app.js';
import { bfsModule } from '../modules/bfs/bfs-module.js';

const app = new SimulatorApp(bfsModule);
app.start();
