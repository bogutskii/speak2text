export const getTranscriptSegmentText = (segment) =>
  typeof segment === "string" ? segment : segment?.text || "";

export const getTranscriptSegmentSource = (segment) =>
  typeof segment === "string" ? "dictation" : segment?.source || "dictation";

export const transcriptSegmentsToText = (segments) =>
  segments.map(getTranscriptSegmentText).join("");

export const normalizeTranscriptSegments = (segments) =>
  segments
    .map((segment) => ({
      text: getTranscriptSegmentText(segment),
      source: getTranscriptSegmentSource(segment),
    }))
    .filter((segment) => segment.text)
    .reduce((normalizedSegments, segment) => {
      const previousSegment = normalizedSegments[normalizedSegments.length - 1];

      if (previousSegment?.source === "manual" && segment.source === "manual") {
        previousSegment.text += segment.text;
        return normalizedSegments;
      }

      normalizedSegments.push(segment);
      return normalizedSegments;
    }, []);

const getCommonPrefixLength = (firstText, secondText) => {
  const maxLength = Math.min(firstText.length, secondText.length);
  let prefixLength = 0;

  while (
    prefixLength < maxLength &&
    firstText[prefixLength] === secondText[prefixLength]
  ) {
    prefixLength += 1;
  }

  return prefixLength;
};

const getCommonSuffixLength = (
  firstText,
  secondText,
  prefixLength
) => {
  const maxLength = Math.min(
    firstText.length - prefixLength,
    secondText.length - prefixLength
  );
  let suffixLength = 0;

  while (
    suffixLength < maxLength &&
    firstText[firstText.length - 1 - suffixLength] ===
      secondText[secondText.length - 1 - suffixLength]
  ) {
    suffixLength += 1;
  }

  return suffixLength;
};

const splitTranscriptSegments = (segments, offsets) => {
  const sortedOffsets = [...new Set(offsets)].sort((first, second) => first - second);
  const pieces = [];
  let segmentStart = 0;

  segments.forEach((segment) => {
    const text = getTranscriptSegmentText(segment);
    const source = getTranscriptSegmentSource(segment);
    const segmentEnd = segmentStart + text.length;
    const cutPoints = [
      ...sortedOffsets.filter(
        (offset) => offset > segmentStart && offset < segmentEnd
      ),
      segmentEnd,
    ];
    let pieceStart = segmentStart;

    cutPoints.forEach((pieceEnd) => {
      if (pieceEnd > pieceStart) {
        pieces.push({
          text: text.slice(pieceStart - segmentStart, pieceEnd - segmentStart),
          source,
          start: pieceStart,
          end: pieceEnd,
        });
      }

      pieceStart = pieceEnd;
    });

    segmentStart = segmentEnd;
  });

  return pieces;
};

export const updateTranscriptSegmentsForEdit = (
  segments,
  previousTranscript,
  nextTranscript,
  changedSource
) => {
  const normalizedSegments = normalizeTranscriptSegments(segments || []);

  if (!nextTranscript) {
    return [];
  }

  if (
    !previousTranscript ||
    transcriptSegmentsToText(normalizedSegments) !== previousTranscript
  ) {
    return [{ text: nextTranscript, source: changedSource }];
  }

  const prefixLength = getCommonPrefixLength(
    previousTranscript,
    nextTranscript
  );
  const suffixLength = getCommonSuffixLength(
    previousTranscript,
    nextTranscript,
    prefixLength
  );
  const previousSuffixStart = previousTranscript.length - suffixLength;
  const nextMiddle = nextTranscript.slice(
    prefixLength,
    nextTranscript.length - suffixLength
  );
  const pieces = splitTranscriptSegments(normalizedSegments, [
    prefixLength,
    previousSuffixStart,
  ]);
  const result = [];

  pieces.forEach((piece) => {
    if (piece.end <= prefixLength) {
      result.push(piece);
    }
  });

  if (nextMiddle) {
    result.push({ text: nextMiddle, source: changedSource });
  }

  pieces.forEach((piece) => {
    if (piece.start >= previousSuffixStart) {
      result.push(piece);
    }
  });

  return normalizeTranscriptSegments(result);
};
