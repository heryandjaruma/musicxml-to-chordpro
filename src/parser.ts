
import xml2js from 'xml2js';
import type { XMLParsedElement } from './types';



/**
 * Parse the MusicXML file and extract measures in its
 * original form and orders.
 * @returns {Array} Array of measures in their original order.
 */
async function getMeasures(xmlData: string) {
  const result = await xml2js.parseStringPromise(xmlData, {
    explicitChildren: true,
    preserveChildrenOrder: true,
    charsAsChildren: true
  })
  const partwise = result['score-partwise']
  const part = partwise['part'][0]
  const measures = part['measure']
  return measures
}

/**
 * Convert a harmony kind from MusicXML to ChordPro format.
 * @param harmonyKind A harmony kind parsed raw with xml2js from MusicXML
 * @returns The corresponding ChordPro extension for the harmony kind.
 */
function fromHarmonyToChordProExtension(harmonyKind: any) {
  if (harmonyKind === 'major') return ''
  if (harmonyKind === 'minor') return 'm'
  if (harmonyKind === 'diminished') return 'dim'
  if (harmonyKind === 'augmented') return 'aug'
  if (harmonyKind === 'dominant') return '7'
  return ''
}

/**
 * Parse a harmony element and extract relevant information.
 * @param harmonyElement A harmony element parsed raw with xml2js from MusicXML
 * @returns An object containing the root and kind of the harmony.
 */
function parseHarmonyElement(harmonyElement: any) {
  return { root: harmonyElement['root'][0]['root-step'][0]._, kind: fromHarmonyToChordProExtension(harmonyElement['kind'][0]._) }
}

/**
 * Parse a lyric element and extract relevant information.
 * @param lyricsElement A lyric element parsed raw with xml2js from MusicXML
 * @returns An object containing the text and syllabic of the lyric.
 */
function parseLyricElement(lyricsElement: any) {
  return { text: lyricsElement['text'][0]._, syllabic: lyricsElement['syllabic'][0]._ }
}

/**
 * Parse elements from a measure and extract relevant information.
 * @param elements Array of elements to parse.
 * @param attributes Attributes of the measure.
 * @returns Array of parsed elements.
 */
function parseElementsFromAMeasure(elements: any[]) {
  const parsedElements: XMLParsedElement[] = []
  for (const element of elements) {
    if (element['#name'] === 'harmony') {
      const { root, kind } = parseHarmonyElement(element)
      parsedElements.push({
        type: 'chord',
        value: root + kind
      })
    }
    else if (element['#name'] === 'note') {
      if (element['lyric']) {
        const { text, syllabic } = parseLyricElement(element['lyric'][0])
        parsedElements.push({
          type: 'lyric',
          value: text,
          syllabic: syllabic
        })
      }
      if (element['rest']) {
        parsedElements.push({
          type: 'rest',
          value: '1'
        })
      }
    }
    else if (element['#name'] === 'print' && element.$?.['new-system'] === 'yes') {
      parsedElements.push({
        type: 'newline',
        value: 'newline'
      })
    }
  }
  return parsedElements
}

/**
 * Parse a MusicXML file and extract relevant information from its measures.
 * @param measures Array of measures to parse.
 * @returns Array of parsed elements.
 */
export default function parseMusicXMLFromMeasures(measures: any[]) {
  let parsedElements: XMLParsedElement[] = []
  for (const measure of measures) {
    parsedElements.push(...parseElementsFromAMeasure(measure.$$))
  }
  return parsedElements
}

export { getMeasures, fromHarmonyToChordProExtension, parseHarmonyElement, parseLyricElement, parseElementsFromAMeasure }