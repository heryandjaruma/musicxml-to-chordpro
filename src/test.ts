import { fromHarmonyToChordProExtension, getHarmonyFromMeasure, getLyricsFromMeasure, getMeasures } from './parser.ts';
import type { XMLParsedElement } from './types.ts';
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_1.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const parsedElements: XMLParsedElement[] = []
for (const element of measures[3].$$) {
  if (element['#name'] === 'harmony') {
    const kind = fromHarmonyToChordProExtension(element['kind'][0]._)
    parsedElements.push({
      type: 'chord',
      value: element['root'][0]['root-step'][0]._ + kind
    })
  }
  else if (element['#name'] === 'note') {
    if (element['lyric']) {
      parsedElements.push({
        type: 'lyric',
        value: element['lyric'][0]['text'][0]._,
        syllabic: element['lyric'][0]['syllabic'][0]._
      })
    }
    if (element['rest']) {
      parsedElements.push({
        type: 'rest',
        value: '1'
      })
    }
  }
}

console.log(parsedElements)