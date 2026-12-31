import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";

// Reverse the lines of a file, byte for byte. Only LF (10) ends a line, so
// working on the raw Buffer keeps every other byte exactly as it was: CR,
// BOM, NUL, blanks and multi-byte characters are never decoded, trimmed or
// repaired. A trailing LF ends the last line (no empty line follows it); a
// last line without one still counts and gains one in the output. An empty
// file gives an empty file.
function reverseLines(data) {
  if (data.length === 0) {
    return data;
  }
  const starts = [0];
  for (let at = data.indexOf(10); at !== -1; at = data.indexOf(10, at + 1)) {
    if (at + 1 < data.length) {
      starts.push(at + 1);
    }
  }
  const endsWithLf = data[data.length - 1] === 10;
  const out = Buffer.alloc(data.length + (endsWithLf ? 0 : 1));
  let pos = 0;
  for (let line = starts.length - 1; line >= 0; line--) {
    const start = starts[line];
    const end =
      line + 1 < starts.length
        ? starts[line + 1] - 1
        : endsWithLf
          ? data.length - 1
          : data.length;
    data.copy(out, pos, start, end);
    pos += end - start;
    out[pos++] = 10;
  }
  return out;
}

const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDirectory)[0];
const answer = reverseLines(readFileSync(inputDirectory + "/" + name));
mkdirSync(outputDirectory, { recursive: true });
writeFileSync(outputDirectory + "/" + name.replace(/\.in$/, ".out"), answer);
