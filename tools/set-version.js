const { execSync, spawnSync } = require('child_process');

function computeVersion() {
  try {
    // Get date/time of last commit in format: YYYY.MM.DD.HHmm
    const gitDate = execSync('git log -1 --format=%cd --date=format:%Y.%m.%d.%H%m', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (gitDate) {
      return `v${gitDate}`;
    }
  } catch {
    // Fallback if git command fails or not in a git repository
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `v${year}.${month}.${day}.${hours}${minutes}`;
}

const versionString = computeVersion();
const separatorIndex = process.argv.indexOf('--');

if (separatorIndex === -1 || separatorIndex === process.argv.length - 1) {
  console.log(versionString);
  process.exit(0);
}

const nxArgs = process.argv.slice(separatorIndex + 1);
const defineArg = `--define.__APP_VERSION__='"${versionString}"'`;

console.log(`[set-version] Injecting APP_VERSION=${versionString}`);

const result = spawnSync('npx', ['nx', ...nxArgs, defineArg], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
