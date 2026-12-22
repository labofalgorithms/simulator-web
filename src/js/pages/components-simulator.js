import { SimulatorApp } from '../core/simulator-app.js';
import { componentsModule } from '../modules/components/components-module.js';

const app = new SimulatorApp(componentsModule);
app.start();
