/**
 * update-emoji-data.mjs
 * Fetches latest Unicode emoji-test.txt specification and parses it into
 * libs/shared/assets/emoji-data.json with version tags and metadata so all games share one dataset.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UNICODE_EMOJI_URLS = [
  'https://unicode.org/Public/emoji/latest/emoji-test.txt',
  'https://unicode.org/Public/emoji/16.0/emoji-test.txt',
];
const LOCAL_FALLBACK_FILE = path.join(__dirname, 'emoji-test.txt');
const TARGET_JSON_PATH = path.join(__dirname, '../../libs/shared/assets/emoji-data.json');

const groupStartId = '# group: ';
const subGroupStartId = '# subgroup: ';
const qualifiedId = '; fully-qualified';

// Unwanted or controversial symbols for casual games
const skipList = [
  'spade suit',
  'heart suit',
  'diamond suit',
  'club suit',
  'crown',
  'pregnant man',
  'troll',
  'identification',
  'bubbles',
  'crutch',
  'x-ray',
  'middle finger',
  'flag:',
];

function extractUnicodeVersion(content, fallbackVersion) {
  const match = content.match(/^#\s*Version:\s*([0-9]+(?:\.[0-9]+)?)/m);
  return match ? match[1] : fallbackVersion;
}

function parseLine(line) {
  const lineSegments = line.split(';');
  const listArray = lineSegments[0].trim().split(/\s+/);
  const hexArray = listArray.map((l) => Number(`0x${l}`));

  const afterHash = line.split('#')[1]?.trim() || '';
  const match = afterHash.match(/^\S+\s+E(\d+(?:\.\d+)?)\s+(.+)$/);

  let versionStr = 'E1.0';
  let versionNum = 1.0;
  let desc = afterHash;

  if (match) {
    versionStr = `E${match[1]}`;
    versionNum = parseFloat(match[1]);
    desc = match[2].trim();
  }

  return {
    sequence: hexArray,
    version: versionStr,
    versionNum,
    desc,
  };
}

async function loadEmojiTestContent() {
  for (const url of UNICODE_EMOJI_URLS) {
    try {
      console.info(`Fetching latest emoji test data from ${url}...`);
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (res.ok) {
        const content = await res.text();
        const version = extractUnicodeVersion(content, '16.0');
        console.info(`Successfully downloaded Unicode Emoji ${version} data.`);
        return { content, source: url, version };
      }
    } catch (err) {
      console.warn(`Network fetch failed for ${url} (${err.message}).`);
    }
  }

  if (fs.existsSync(LOCAL_FALLBACK_FILE)) {
    const content = fs.readFileSync(LOCAL_FALLBACK_FILE, { encoding: 'utf-8' });
    const version = extractUnicodeVersion(content, '14.0');
    console.warn(`Falling back to local ${LOCAL_FALLBACK_FILE} (Unicode Emoji ${version}).`);
    return { content, source: LOCAL_FALLBACK_FILE, version };
  }

  throw new Error('Unable to obtain emoji-test.txt from network or local file.');
}

async function main() {
  const { content, source, version } = await loadEmojiTestContent();
  const emojiData = [];

  let currentGroup = null;
  let currentSubGroup = null;
  let totalEmojis = 0;

  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    if (line.startsWith(groupStartId)) {
      const groupId = line.replace(groupStartId, '').trim();
      currentGroup = { id: groupId, subGroup: [] };
      emojiData.push(currentGroup);
      currentSubGroup = null;
    } else if (line.startsWith(subGroupStartId)) {
      if (!currentGroup) continue;
      const subGroupId = line.replace(subGroupStartId, '').trim();
      currentSubGroup = { id: subGroupId, codes: [] };
      currentGroup.subGroup.push(currentSubGroup);
    } else if (line.includes(qualifiedId)) {
      if (!currentGroup || !currentSubGroup) continue;
      const lower = line.toLowerCase();
      if (skipList.every((skip) => !lower.includes(skip))) {
        const item = parseLine(line);
        currentSubGroup.codes.push(item);
        totalEmojis++;
      }
    }
  }

  // Filter out non-playable groups (Flags, Component)
  const filteredData = emojiData.filter((g) => g.id !== 'Flags' && g.id !== 'Component');

  // Filter out any empty subgroups
  for (const group of filteredData) {
    group.subGroup = group.subGroup.filter((sg) => sg.codes.length > 0);
  }

  const payload = {
    metadata: {
      unicodeVersion: version,
      generatedAt: new Date().toISOString().split('T')[0],
      source,
      groupCount: filteredData.length,
      totalEmojis,
    },
    groups: filteredData,
  };

  if (fs.existsSync(TARGET_JSON_PATH)) {
    try {
      const existing = JSON.parse(fs.readFileSync(TARGET_JSON_PATH, 'utf-8'));
      const sameVersion = existing?.metadata?.unicodeVersion === payload.metadata.unicodeVersion;
      const sameGroups = JSON.stringify(existing?.groups) === JSON.stringify(payload.groups);
      if (sameVersion && sameGroups) {
        console.info(
          `Emoji dataset is already up to date (Unicode ${version}, ${totalEmojis} emojis). No changes written.`,
        );
        return;
      }
    } catch {
      // Proceed with overwrite if existing JSON cannot be parsed
    }
  }

  const targetDir = path.dirname(TARGET_JSON_PATH);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.writeFileSync(TARGET_JSON_PATH, JSON.stringify(payload, null, 2), 'utf-8');
  console.info(`Saved ${totalEmojis} emojis to ${TARGET_JSON_PATH}`);
}

main().catch((err) => {
  console.error('Failed to update emoji data:', err);
  process.exit(1);
});
