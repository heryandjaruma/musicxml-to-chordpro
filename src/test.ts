import { getMeasures, parseHarmonyElement, parseLyricElement } from './parser.ts';
import type { XMLParsedElement } from './types.ts';
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_1.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const parsedElements: XMLParsedElement[] = []
for (const measure of measures) {
  console.log(measure.$$)
}

// for (const element of measures[3].$$) {
//   if (element['#name'] === 'harmony') {
//     const {root, kind} = parseHarmonyElement(element)
//     parsedElements.push({
//       type: 'chord',
//       value: root + kind
//     })
//   }
//   else if (element['#name'] === 'note') {
//     if (element['lyric']) {
//       const {text, syllabic} = parseLyricElement(element['lyric'][0])
//       parsedElements.push({
//         type: 'lyric',
//         value: text,
//         syllabic: syllabic
//       })
//     }
//     if (element['rest']) {
//       parsedElements.push({
//         type: 'rest',
//         value: '1'
//       })
//     }
//   }
// }

// console.log(parsedElements)