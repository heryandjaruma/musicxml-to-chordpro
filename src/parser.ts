
import xml2js from 'xml2js';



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

function fromHarmonyToChordProExtension(harmonyKind: any) {
    if (harmonyKind === 'major') return 'maj'
    if (harmonyKind === 'minor') return 'm'
    if (harmonyKind === 'diminished') return 'dim'
    if (harmonyKind === 'augmented') return 'aug'
    return ''
}

async function getHarmonyFromMeasure(measure: any) {
    const harmonies = measure['harmony']
    if (!harmonies) return []
    return harmonies
}

async function getLyricsFromMeasure(measure: any) {
    const lyrics = measure['note'].map((note: any) => note['lyric'])
    return lyrics
}

export { getMeasures, fromHarmonyToChordProExtension, getHarmonyFromMeasure, getLyricsFromMeasure }