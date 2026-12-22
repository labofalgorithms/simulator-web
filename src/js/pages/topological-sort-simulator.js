import { SimulatorApp } from '../core/simulator-app.js';
import { topologicalSortModule } from '../modules/topological-sort/topological-sort-module.js';

const app = new SimulatorApp(topologicalSortModule);
app.start();
