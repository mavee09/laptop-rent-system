import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const services = ['frontend', 'backend'];
const children = services.map((service) => {
  const child = spawn(npm, ['run', service], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  child.on('error', (error) => {
    console.error(`Could not start ${service}:`, error.message);
    stopAll(1);
  });
  child.on('exit', (code) => {
    if (code && code !== 0) stopAll(code);
  });

  return child;
});

let stopping = false;
function stopAll(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = exitCode;
}

process.on('SIGINT', () => stopAll());
process.on('SIGTERM', () => stopAll());
