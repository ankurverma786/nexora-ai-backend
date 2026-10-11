export function createChunks(text, chunkSize = 1000, overlap = 200) {

    const chunks = [];

    let start = 0;

    while (start < text.length) {

        const end = start + chunkSize;

        const chunk = text.slice(start, end).trim();

        if (chunk.length > 0) {
            chunks.push({
                text: chunk.trim(),
                chunkIndex: chunks.length,
                startIndex: start,
                endIndex: Math.min(end, text.length)
            });
        }

        start = end - overlap;
    }

    return chunks;
}