# Wren's Goodbye — Trace Labs "Invisible" challenge, December 2026

**Category:** OSINT · Steganography / Classical sources
**Flags solved:** 1 of 1
**Tools:** `xxd`, a PNG bit-plane dump, a zero-width decoder ([decode.ts](decode.ts), run with `bun`), The Latin Library

> **Spoiler policy:** this write-up shows the method only. The decoded riddle, its source text and the flag are left out so the challenge stays solvable.

## Summary

An agent named Wren sent a short goodbye note that her analysts didn't believe. The image that came with it was a decoy. The note itself had about 1,800 zero-width characters hidden in it, and they spelled out a riddle in binary. The riddle pointed to an invisible-ink recipe in a classical Latin poem, and the flag was two words from that passage.

## Starting Evidence

> "We lost contact with Wren three days ago. This morning her last message reached the desk. It reads like a goodbye, nothing more. Our analysts don't buy it. Look closer at what she sent us. Find what Wren is really telling us and answer her questions."
>
The note ([evidence/goodbye.txt](evidence/goodbye.txt)), as it looks on screen:

> Hi all,
>
> I'm stepping away for a while. Thank you for the coffee, the late nights and the patience.
> Water the plant on my desk, it hates being ignored.
>
> Don't come looking. I'll write when I can.
>
> W

![Challenge image](images/00-challenge-image.png)

What I noticed first:

- "Look closer at what she sent us" means the carrier is something she sent, either the image or the text.
- "It hates being ignored" is an odd line to write in a goodbye. It reads as a hint about something a normal reader skips over.
- The flag format called for two words of fixed lengths.

## Dead end: the cover image

I checked the image first, since images are the usual place to hide data:

1. **Metadata and structure:** only the IHDR, IDAT and IEND chunks, with no text chunks and nothing appended after IEND.
2. **LSB extraction:** I read bit planes 0–2 of every colour channel, in both row and column order. None of them produced readable text or a `flag` string.
3. **Visual checks:** I boosted the shadows and amplified the low bits around the plant and the note. Only normal render noise showed up.

![Shadows boosted 8x: nothing hidden in the dark areas](images/01-boosted-shadows.png)

With no payload in the image, that left the text.

## Flag: decode the note, then answer the riddle

1. **Observation:** The note's file is 5,583 bytes, which is far too big for 190 visible characters. A hex dump showed long runs of `e2 80 8c` and `e2 80 8d` right after "Hi all," and inside the later sentences. Those bytes are U+200C (ZWNJ) and U+200D (ZWJ), two characters that take up no space on screen. Text that is "ignored" by the reader, as the hint said.

   ```
   00000000: 4869 2061 6c6c 2ce2 808c e280 8ce2 808c  Hi all,.........
   ```

2. **Decode:** Only two symbols are used, so it's binary. With ZWNJ = 0 and ZWJ = 1, the 1,792 bits read as 224 ASCII characters:

   ```bash
   bun decode.ts evidence/goodbye.txt
   ```

   The result was an English riddle. It described an old trick for invisible ink, asked me to identify the poet who taught it, and asked for two Latin words from his recipe, spelled exactly as The Latin Library prints them.

3. **Pivot:** Searching for classical sources on invisible ink pointed to one Latin poet who wrote advice for lovers on getting secret notes past a guard. I found the passage in his poem on The Latin Library and read it alongside an English translation, so I understood what each word was doing.

4. **Answer the two questions:** One word named what to write with, and the other named what the revealing dust was made of. The second one shows how the trick works: the ink stays invisible until you dust it with powder, which sticks to the dried ink.

5. **Confirmation:** I used the exact inflected forms the Latin Library prints, as the riddle asked, not the dictionary forms. Both words matched the letter counts in the flag format.

**Flag:** withheld.

## Lessons Learned

- **Check the file size before you start on pixels.** A text file much bigger than what it shows on screen is the fastest tell, and I would have found the payload in seconds if I had started with the text.
- **Copying text can wipe out the evidence.** Pasting the note into a chat or a web form stripped the zero-width characters. Work from the original file and look at its bytes with `xxd`.
- **The story carries the hints.** "It hates being ignored" pointed straight at invisible characters. The image was there to waste time.
- **"Exactly as printed" means the inflected form.** Latin answers often turn on the case ending. Copy the word from the source the puzzle names instead of looking it up in a dictionary.

## References

- [The Latin Library](https://www.thelatinlibrary.com/)
- [Zero-width non-joiner (U+200C) — Wikipedia](https://en.wikipedia.org/wiki/Zero-width_non-joiner)
- [Zero-width joiner (U+200D) — Wikipedia](https://en.wikipedia.org/wiki/Zero-width_joiner)
