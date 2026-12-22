import { SimulatorApp } from '../core/simulator-app.js';
import { bipartiteModule } from '../modules/bipartite/bipartite-module.js';

const app = new SimulatorApp(bipartiteModule);
app.start();
