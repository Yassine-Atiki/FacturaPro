import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '../../articles.json');

export const readData = async () => {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
};

export const writeData = async (data) => {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

export const getNextId = (items) => {
  if (!items.length) return 1;
  return Math.max(...items.map((i) => i.id)) + 1;
};
