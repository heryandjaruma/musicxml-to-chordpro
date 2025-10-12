type XMLParsedElement = {
    type: 'chord' | 'lyric' | 'rest' | 'newline' | 'rehearsal'
    value: any // does not have newline
    syllabic?: string // only for lyrics
}

export type { XMLParsedElement }