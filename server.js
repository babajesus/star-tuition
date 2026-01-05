import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

// Get current directory in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create require for CommonJS compatibility
const require = createRequire(import.meta.url);

// Change working directory to 'server' so .env is found correctly
const serverDir = path.join(__dirname, 'server');
process.chdir(serverDir);

console.log('Starting server from root proxy...');
// Require the actual server file
require('./server/server.js');
