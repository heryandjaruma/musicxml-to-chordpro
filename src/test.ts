import { getMeasures, parseElementsFromAMeasure, parseHarmonyElement, parseLyricElement } from './parser.ts';
import type { XMLParsedElement } from './types.ts';
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_1.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

let parsedElements: XMLParsedElement[] = []

for (const measure of measures) {
  parsedElements.push(...parseElementsFromAMeasure(measure.$$))
}

console.log(parsedElements)