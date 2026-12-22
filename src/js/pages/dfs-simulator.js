import { SimulatorApp } from '../core/simulator-app.js';
import { dfsModule } from '../modules/dfs/dfs-module.js';

const app = new SimulatorApp(dfsModule);
app.start();
