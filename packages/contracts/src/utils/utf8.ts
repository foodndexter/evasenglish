export function getUtf8ByteLength(value: string): number {
  let bytes = 0;

  for (const char of value) {
    const code = char.codePointAt(0)!;

    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code <= 0xffff) bytes += 3;
    else bytes += 4;
  }

  return bytes;
}
