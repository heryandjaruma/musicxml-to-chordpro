/**
 * Converter module.
 * Converts MusicXML to ChordPro format after parsing.
 */

import type { XMLParsedElement } from "./types";

function toChordPro(tokens: XMLParsedElement[]): string {
  let result = '';
  let line = '';
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];

    if (token.type === 'chord') {
      line += `[${token.value}]`;
    } 
    else if (token.type === 'lyric') {
      line += token.value
      
      if (token.syllabic === 'end' || token.syllabic === 'single') {
        line += ' ';
      }
    }
    else if (token.type === 'rest') {
      line += ' ';
    }
    else if (token.type === 'newline') {
      if (line.trim()) {
        result += line.trim() + '\n';
        line = '';
      }
    } else if (token.type === 'rehearsal') {
      if (line.trim()) {
        result += line.trim() + '\n';
        line = '';
      }
      result += `{${token.value}}\n`;
    }

    i++;
  }

  if (line.trim()) {
    result += line.trim();
  }

  return result;
}

export { toChordPro }