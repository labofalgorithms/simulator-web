import { SimulatorApp } from '../core/simulator-app.js';
import { graphRepresentationsModule } from '../modules/graph-representations/graph-representations-module.js';

const app = new SimulatorApp(graphRepresentationsModule);
app.start();
