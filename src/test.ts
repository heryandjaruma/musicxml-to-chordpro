import parseMusicXMLFromMeasures, { getMeasures, parseElementsFromAMeasure, parseHarmonyElement, parseLyricElement } from './parser.ts';
import type { XMLParsedElement } from './types.ts';
import fs from 'fs';
import { toChordPro } from './converter.ts';

const xmlData = fs.readFileSync('nyanyian_4.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const parsedElements = parseMusicXMLFromMeasures(measures)

const chordPro = toChordPro(parsedElements)

console.log(chordPro)