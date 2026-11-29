import { SimulatorApp } from '../core/simulator-app.js';
import { branchAndBoundModule } from '../modules/branch-and-bound/branch-and-bound-module.js';

const app = new SimulatorApp(branchAndBoundModule);
app.start();
