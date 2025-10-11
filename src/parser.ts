import { XMLParser } from 'fast-xml-parser';
import type { XMLParsedElement } from './types';

/**
 * Parse the MusicXML file and extract measures in its
 * original form and orders.
 * @returns {Array} Array of measures in their original order.
 */
async function getMeasures(xmlData: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseAttributeValue: true,
    trimValues: true
  });
  
  const result = parser.parse(xmlData);
  const partwise = result['score-partwise'];
  const part = Array.isArray(partwise.part) ? partwise.part[0] : partwise.part;
  const measures = Array.isArray(part.measure) ? part.measure : [part.measure];
  
  return measures;
}

/**
 * Convert a harmony kind from MusicXML to ChordPro format.
 * @param harmonyKind A harmony kind parsed from MusicXML
 * @returns The corresponding ChordPro extension for the harmony kind.
 */
function fromHarmonyToChordProExtension(harmonyKind: string) {
  if (harmonyKind === 'major') return '';
  if (harmonyKind === 'minor') return 'm';
  if (harmonyKind === 'diminished') return 'dim';
  if (harmonyKind === 'augmented') return 'aug';
  if (harmonyKind === 'dominant') return '7';
  return '';
}

/**
 * Parse a harmony element and extract relevant information.
 * @param harmonyElement A harmony element parsed from MusicXML
 * @returns An object containing the root and kind of the harmony.
 */
function parseHarmonyElement(harmonyElement: any) {
  const rootStep = harmonyElement.root['root-step'];
  const kind = harmonyElement.kind;
  
  return {
    root: typeof rootStep === 'string' ? rootStep : rootStep['#text'],
    kind: fromHarmonyToChordProExtension(typeof kind === 'string' ? kind : kind['#text'])
  };
}

/**
 * Parse a lyric element and extract relevant information.
 * @param lyricsElement A lyric element parsed from MusicXML
 * @returns An object containing the text and syllabic of the lyric.
 */
function parseLyricElement(lyricsElement: any) {
  const text = lyricsElement.text;
  const syllabic = lyricsElement.syllabic;
  
  return {
    text: typeof text === 'string' ? text : text['#text'],
    syllabic: typeof syllabic === 'string' ? syllabic : syllabic['#text']
  };
}

/**
 * Parse elements from a measure and extract relevant information.
 * @param measure The measure object containing various musical elements.
 * @returns Array of parsed elements.
 */
function parseElementsFromAMeasure(measure: any) {
  const parsedElements: XMLParsedElement[] = [];
  
  // Extract all child elements - fast-xml-parser structures them as direct properties
  const elementKeys = Object.keys(measure).filter(key => !key.startsWith('@_'));
  
  // Process each type of element that might exist
  const processElement = (key: string, element: any) => {
    if (key === 'harmony') {
      const { root, kind } = parseHarmonyElement(element);
      parsedElements.push({
        type: 'chord',
        value: root + kind
      });
    }
    else if (key === 'note') {
      if (element.lyric) {
        const lyric = Array.isArray(element.lyric) ? element.lyric[0] : element.lyric;
        const { text, syllabic } = parseLyricElement(lyric);
        parsedElements.push({
          type: 'lyric',
          value: text,
          syllabic: syllabic
        });
      }
      if (element.rest) {
        parsedElements.push({
          type: 'rest',
          value: '1'
        });
      }
    }
    else if (key === 'print' && element['@_new-system'] === 'yes') {
      parsedElements.push({
        type: 'newline',
        value: 'newline'
      });
    }
  };
  
  // Iterate through measure properties in order
  for (const key of elementKeys) {
    const value = measure[key];
    
    if (Array.isArray(value)) {
      // If it's an array, process each element
      value.forEach(element => processElement(key, element));
    } else if (value) {
      // If it's a single element, process it
      processElement(key, value);
    }
  }
  
  return parsedElements;
}

/**
 * Parse a MusicXML file and extract relevant information from its measures.
 * @param measures Array of measures to parse.
 * @returns Array of parsed elements.
 */
export default function parseMusicXMLFromMeasures(measures: any[]) {
  let parsedElements: XMLParsedElement[] = [];
  
  for (const measure of measures) {
    parsedElements.push(...parseElementsFromAMeasure(measure));
  }
  
  return parsedElements;
}

export {
  getMeasures,
  fromHarmonyToChordProExtension,
  parseHarmonyElement,
  parseLyricElement,
  parseElementsFromAMeasure
};