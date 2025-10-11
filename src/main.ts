import './style.css'
import { toChordPro } from './converter.ts';
import parseMusicXMLFromMeasures, { getMeasures } from './parser.ts';

const xml = await fetch('/nyanyian_4.musicxml')
const xmlData = await xml.text()

const measures = await getMeasures(xmlData)

const parsedElements = parseMusicXMLFromMeasures(measures)

const chordPro = toChordPro(parsedElements)

console.log(chordPro)