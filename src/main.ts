import './style.css'
import { toChordPro } from './converter.ts';
import parseMusicXMLFromMeasures, { getMeasures } from './parser.ts';
import { parseChordPro } from './renderer.ts';

const xml = await fetch('/nyanyian_4.musicxml')
const xmlData = await xml.text()

const measures = await getMeasures(xmlData)
// console.log(measures)

const parsedElements = parseMusicXMLFromMeasures(measures)
// console.log(parsedElements)

const chordPro = toChordPro(parsedElements)

console.log(chordPro)


const container = document.getElementById('chordpro')
if (container) {
  container.innerHTML = parseChordPro(chordPro)
}

