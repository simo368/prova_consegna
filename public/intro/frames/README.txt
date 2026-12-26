PRODUCTION IMAGE SEQUENCE

If you want to use a frame sequence instead of the procedural demo scene:
1. Export 60–90 WebP frames in 16:9, all at the same dimensions.
2. Name them frame-001.webp, frame-002.webp, ... frame-072.webp.
3. Copy the files into this folder.
4. Open src/data/intro.ts and set mode: 'sequence'.
5. Set sequence.count to the exact number of exported frames.

Scroll progress is mapped 1:1 to the sequence index. The procedural scene remains
available as the default fallback when mode is 'demo'.
