import parseMusicXMLFromMeasures, { getMeasures, parseElementsFromAMeasure, parseHarmonyElement, parseLyricElement } from './parser.ts';
import type { XMLParsedElement } from './types.ts';
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_1.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const parsedElements = parseMusicXMLFromMeasures(measures)

console.log(parsedElements)