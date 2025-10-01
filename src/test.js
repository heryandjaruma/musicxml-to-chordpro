import { getMeasures } from './parser.ts';
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_2.musicxml', 'utf-8')

await getMeasures(xmlData)