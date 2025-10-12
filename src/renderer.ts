function parseChordPro(template: string, transpose: number | false = false): string {
	const chordregex = /\[([^\]]*)\]/;
	const inword = /[a-z]-$/;
	const buffer: string[] = [];
	let last_was_lyric = false;

	const transpose_chord = (chord: string, trans: number): string => {
		const notes = ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'];
		const regex = /([A-Z][b#]?)/g;
		const modulo = (n: number, m: number): number => {
			return ((n % m) + m) % m;
		};

		return chord.replace(regex, ($1: string): string => {
			let note = $1;
			if (note.length > 1 && note[1] === 'b') {
				if (note[0] === 'A') {
					note = "G#";
				} else {
					note = String.fromCharCode(note[0].charCodeAt(0) - 1) + '#';
				}
			}
			const index = notes.indexOf(note);
			if (index !== -1) {
				const newIndex = modulo(index + trans, notes.length);
				return notes[newIndex];
			}
			return 'XX';
		});
	};

	if (!template) return "";

	template.split("\n").forEach((line: string, linenum: number) => {
		/* Comment, ignore */
		if (line.match(/^#/)) {
			return;
		}

		/* Chord line */
		if (line.match(chordregex)) {
			if (!buffer.length) {
				buffer.push('<div class="lyric_block">');
				last_was_lyric = true;
			} else if (!last_was_lyric) {
				buffer.push('</div><div class="lyric_block">');
				last_was_lyric = true;
			}

			let chords = "";
			let lyrics = "";
			let chordlen = 0;

			line.split(chordregex).forEach((word: string, pos: number) => {
				let dash = 0;
				/* Lyrics */
				if ((pos % 2) === 0) {
					lyrics = lyrics + word.replace(' ', "&nbsp;");
					/*
					 * Whether or not to add a dash (within a word)
					 */
					if (word.match(inword)) {
						dash = 1;
					}
					/*
					 * Apply padding.  We never want two chords directly adjacent,
					 * so unconditionally add an extra space.
					 */
					if (word && word.length < chordlen) {
						chords = chords + "&nbsp;";
						lyrics = (dash === 1) ? lyrics + "-&nbsp;" : lyrics + "&nbsp;&nbsp;";
						for (let i = chordlen - word.length - dash; i !== 0; i--) {
							lyrics = lyrics + "&nbsp;";
						}
					} else if (word && word.length === chordlen) {
						chords = chords + "&nbsp;";
						lyrics = (dash === 1) ? lyrics + "-" : lyrics + "&nbsp;";
					} else if (word && word.length > chordlen) {
						for (let i = word.length - chordlen; i !== 0; i--) {
							chords = chords + "&nbsp;";
						}
					}
				} else {
					/* Chords */
					let chord = word.replace(/[[]]/, "");
					if (transpose !== false) {
						chord = transpose_chord(chord, transpose);
					}
					chordlen = chord.length;
					chords = chords + '<span class="chord" data-original-val="' + chord + '">' + chord + '</span>';
				}
			});

			buffer.push('<span class="line">' + chords + "<br/>\n" + lyrics + "</span><br/>");
			return;
		}

		/* Commands, ignored for now */
		if (line.match(/^{.*}/)) {
			if (!buffer.length) {
				buffer.push('<div class="command_block">');
				last_was_lyric = false;
			} else if (last_was_lyric) {
				buffer.push('</div><div class="command_block">');
				last_was_lyric = false;
			}

			const matches = line.match(/^{(title|t|subtitle|st|comment|c):\s*(.*)}/i);
			if (matches && matches.length >= 3) {
				const command = matches[1];
				const text = matches[2];
				let wrap = "";

				switch (command) {
					case "title":
					case "t":
						wrap = "h1";
						break;
					case "subtitle":
					case "st":
						wrap = "h4";
						break;
					case "comment":
					case "c":
						wrap = "em";
						let displayText = text;

						if (text.toLowerCase() === 'chorus') {
							buffer.push('<br/>');
							displayText = '[Koor]';
						} else if (text.toLowerCase().includes('chorus')) {
							buffer.push('<br/>');
							displayText = '[' + text.toUpperCase() + ']';
						}

						buffer.push('<' + wrap + ' class="' + command + '">' + displayText + '</' + wrap + '>');
						wrap = "";
						break;
				}

				if (wrap) {
					buffer.push('<' + wrap + ' class="' + command + '">' + text + '</' + wrap + '>');
				}
			}
			return;
		}

		/* Anything else */
		buffer.push(line + "<br/>");
	});

	return buffer.join("\n");
}

export { parseChordPro };