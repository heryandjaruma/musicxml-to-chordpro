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
    trimValues: true,
    preserveOrder: true,
    unpairedTags: ["hr", "br", "link", "meta"]
  });

  const result = parser.parse(xmlData);

  // Find score-partwise in the ordered structure
  const scorePartwise = result.find((item: any) => item['score-partwise']);
  const partwiseContent = scorePartwise['score-partwise'];

  // Find part in the ordered structure
  const partItem = partwiseContent.find((item: any) => item.part);
  const partContent = partItem ? partItem.part : [];

  // Extract measures - they're in order now
  const measures = partContent.filter((item: any) => item.measure).map((item: any) => item.measure);

  return measures.length > 0 ? measures : [partContent];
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
  const rootItem = harmonyElement.find((item: any) => item.root);
  const kindItem = harmonyElement.find((item: any) => item.kind);

  const rootStep = rootItem?.root?.find((item: any) => item['root-step']);
  const kind = kindItem?.kind;

  const rootValue = rootStep ? rootStep['root-step'][0]['#text'] : '';
  const kindValue = Array.isArray(kind) ? kind[0]['#text'] : (kind?.['#text'] || kind || '');

  return {
    root: rootValue,
    kind: fromHarmonyToChordProExtension(kindValue)
  };
}

/**
 * Parse a lyric element and extract relevant information.
 * @param lyricsElement A lyric element parsed from MusicXML
 * @returns An object containing the text and syllabic of the lyric.
 */
function parseLyricElement(lyricsElement: any) {
  const textItem = lyricsElement.find((item: any) => item.text);
  const syllabicItem = lyricsElement.find((item: any) => item.syllabic);

  const text = textItem?.text;
  const syllabic = syllabicItem?.syllabic;

  return {
    text: Array.isArray(text) ? text[0]['#text'] : (text?.['#text'] || text || ''),
    syllabic: Array.isArray(syllabic) ? syllabic[0]['#text'] : (syllabic?.['#text'] || syllabic || '')
  };
}

/**
 * Parse elements from a measure and extract relevant information.
 * @param measure The measure array containing various musical elements in order.
 * @returns Array of parsed elements.
 */
function parseElementsFromAMeasure(measure: any[]) {
  const parsedElements: XMLParsedElement[] = [];

  if (!Array.isArray(measure)) {
    return parsedElements;
  }

  // Process each element in order
  for (const element of measure) {
    const elementType = Object.keys(element).find(key => !key.startsWith('@_') && !key.startsWith('#'));

    if (!elementType) continue;

    const elementValue = element[elementType];

    if (elementType === 'harmony') {
      const { root, kind } = parseHarmonyElement(elementValue);
      parsedElements.push({
        type: 'chord',
        value: root + kind
      });
    }
    else if (elementType === 'note') {
      // Check for lyric in the note
      const lyricItem = elementValue.find((item: any) => item.lyric);
      if (lyricItem) {
        const { text, syllabic } = parseLyricElement(lyricItem.lyric);
        parsedElements.push({
          type: 'lyric',
          value: text,
          syllabic: syllabic
        });
      }

      // Check for rest
      const restItem = elementValue.find((item: any) => item.rest);
      if (restItem) {
        parsedElements.push({
          type: 'rest',
          value: '1'
        });
      }
    }
    else if (elementType === 'print') {
      const attrs = element[':@'];
      if (attrs?.['@_new-system'] === 'yes') {
        parsedElements.push({
          type: 'newline',
          value: 'newline'
        });
      }
    }
    else if (elementType === 'direction') {
      // add parsing rehearsal text
      const targetValue = element['direction']?.[0]?.['direction-type']?.[0]?.['rehearsal']?.[0]?.['#text'];
      // if (targetValue && targetValue.toLowerCase() === 'verse') {
      //   parsedElements.push({
      //     type: 'rehearsal',
      //     value: 'verse'
      //   });
      // } 

      // push into parsedElements into the second last

      if (targetValue && targetValue.toLowerCase() === 'chorus') {
        parsedElements.splice(-2, 0, {
          type: 'rehearsal',
          value: 'comment: chorus'
        })
      }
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