import { SimulatorApp } from '../core/simulator-app.js';
import { digraphsModule } from '../modules/digraphs/digraphs-module.js';

const app = new SimulatorApp(digraphsModule);
app.start();
