import dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPaths = [
    join(__dirname, '.env'),
    join(__dirname, '..', '.env')
];
// Try to find .env file in possible locations
const envPath = envPaths.find(path => existsSync(path));
if (!envPath) {
    console.error('No .env file found in any of these locations:', envPaths);
    process.exit(1);
}
// console.logs are commented out, because emitting stuff to stdout can mess up the MCP client
// In particular, this causes weird errors from https://github.com/SecretiveShell/MCP-Bridge
// console.log('Loading .env file from:', envPath);
dotenv.config({ path: envPath });
// console.log('Environment variables loaded. GITHUB_PERSONAL_ACCESS_TOKEN exists:', !!process.env.GITHUB_PERSONAL_ACCESS_TOKEN);
