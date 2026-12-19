import { SimulatorApp } from '../core/simulator-app.js';
import { graphBasicsModule } from '../modules/graph-basics/graph-basics-module.js';

const app = new SimulatorApp(graphBasicsModule);
app.start();
