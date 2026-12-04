import {
  getTranscriptSegmentSource,
  getTranscriptSegmentText,
  normalizeTranscriptSegments,
  transcriptSegmentsToText,
  updateTranscriptSegmentsForEdit,
} from "./transcriptSegments";

const punctuationBeforePattern = /[ \t]+([.,!?;:…)\]}])/g;
const doubleWhitespacePattern = /[ \t]{2,}/g;
const missingSpaceAfterPunctuationPattern = /([.,!?;:…])(?=\p{L})/gu;
const sentenceEndPattern = /[.!?…]$/u;
const alphaNumericEndPattern = /[\p{L}\p{N}]$/u;
const lowerCaseLetterPattern = /\p{Ll}/u;
const upperCaseLetterPattern = /\p{Lu}/u;

const getPositionedSegments = (segments) => {
  let position = 0;

  return normalizeTranscriptSegments(segments || []).map((segment, index) => {
    const text = getTranscriptSegmentText(segment);
    const positionedSegment = {
      ...segment,
      index,
      text,
      source: getTranscriptSegmentSource(segment),
      start: position,
      end: position + text.length,
    };

    position += text.length;
    return positionedSegment;
  });
};

const isSentenceStartContext = (context) => {
  if (/\n[ \t]*$/u.test(context)) {
    return true;
  }

  const significantContext = context.replace(
    /[[\s"'«»“”‘’()\]{}]+$/gu,
    ""
  );

  return (
    !significantContext || sentenceEndPattern.test(significantContext)
  );
};

const createEdit = ({
  type,
  start,
  end,
  replacement,
  text,
  priority,
}) => ({
  type,
  start,
  end,
  replacement,
  before: text.slice(start, end),
  after: replacement,
  priority,
});

const addEdit = (edits, edit) => {
  const key = `${edit.type}:${edit.start}:${edit.end}:${edit.replacement}`;

  if (!edits.some((existingEdit) => existingEdit.key === key)) {
    edits.push({ ...edit, key });
  }
};

const editsOverlap = (firstEdit, secondEdit) =>
  firstEdit.start < secondEdit.end && secondEdit.start < firstEdit.end;

const removeOverlappingEdits = (edits) => {
  const sortedEdits = [...edits].sort(
    (firstEdit, secondEdit) =>
      firstEdit.start - secondEdit.start ||
      firstEdit.priority - secondEdit.priority ||
      firstEdit.end - secondEdit.end
  );
  const acceptedEdits = [];

  sortedEdits.forEach((edit) => {
    if (
      !acceptedEdits.some((acceptedEdit) => editsOverlap(edit, acceptedEdit))
    ) {
      acceptedEdits.push(edit);
    }
  });

  return acceptedEdits.sort(
    (firstEdit, secondEdit) =>
      firstEdit.start - secondEdit.start || firstEdit.end - secondEdit.end
  );
};

export const findTextEdits = (text, segments) => {
  const positionedSegments = getPositionedSegments(segments);

  if (!text || transcriptSegmentsToText(positionedSegments) !== text) {
    return [];
  }

  const edits = [];

  positionedSegments.forEach((segment) => {
    if (segment.source !== "dictation") {
      return;
    }

    punctuationBeforePattern.lastIndex = 0;
    let match;

    while ((match = punctuationBeforePattern.exec(segment.text))) {
      addEdit(
        edits,
        createEdit({
          type: "punctuation-space",
          start: segment.start + match.index,
          end: segment.start + match.index + match[0].length - 1,
          replacement: "",
          text,
          priority: 0,
        })
      );
    }

    for (let index = 0; index < segment.text.length; index += 1) {
      const character = segment.text[index];
      const absoluteIndex = segment.start + index;

      if (
        lowerCaseLetterPattern.test(character) &&
        isSentenceStartContext(text.slice(0, absoluteIndex))
      ) {
        addEdit(
          edits,
          createEdit({
            type: "capitalization",
            start: absoluteIndex,
            end: absoluteIndex + character.length,
            replacement: character.toUpperCase(),
            text,
            priority: 1,
          })
        );
      }
    }

    missingSpaceAfterPunctuationPattern.lastIndex = 0;

    while ((match = missingSpaceAfterPunctuationPattern.exec(segment.text))) {
      const punctuation = match[1];
      const previousCharacter = segment.text[match.index - 1];
      const nextCharacter = text[segment.start + match.index + 1];

      if (
        punctuation === "." &&
        /\d/.test(previousCharacter || "") &&
        /\d/.test(nextCharacter || "")
      ) {
        continue;
      }

      addEdit(
        edits,
        createEdit({
          type: "missing-space",
          start: segment.start + match.index + 1,
          end: segment.start + match.index + 1,
          replacement: " ",
          text,
          priority: 2,
        })
      );
    }

    doubleWhitespacePattern.lastIndex = 0;

    while ((match = doubleWhitespacePattern.exec(segment.text))) {
      addEdit(
        edits,
        createEdit({
          type: "whitespace",
          start: segment.start + match.index,
          end: segment.start + match.index + match[0].length,
          replacement: " ",
          text,
          priority: 5,
        })
      );
    }
  });

  positionedSegments.forEach((segment, index) => {
    const nextSegment = positionedSegments[index + 1];

    if (
      segment.source !== "dictation" ||
      !nextSegment ||
      nextSegment.source !== "dictation"
    ) {
      return;
    }

    const currentCoreEnd =
      segment.start + segment.text.replace(/[\s]+$/u, "").length;
    const currentCore = text.slice(segment.start, currentCoreEnd);
    const nextTextMatch = nextSegment.text.match(/^\s*([\p{L}])/u);

    if (
      currentCore &&
      alphaNumericEndPattern.test(currentCore) &&
      nextTextMatch &&
      upperCaseLetterPattern.test(nextTextMatch[1])
    ) {
      const hasBoundaryWhitespace =
        currentCoreEnd < segment.end || /^\s/u.test(nextSegment.text);

      addEdit(
        edits,
        createEdit({
          type: "missing-punctuation",
          start: currentCoreEnd,
          end: currentCoreEnd,
          replacement: hasBoundaryWhitespace ? "." : ". ",
          text,
          priority: 3,
        })
      );
    }
  });

  const lastSegment = positionedSegments[positionedSegments.length - 1];

  if (lastSegment && lastSegment.source === "dictation") {
    const coreEnd =
      lastSegment.start + lastSegment.text.replace(/[\s]+$/u, "").length;
    const coreText = text.slice(lastSegment.start, coreEnd);

    if (coreText && alphaNumericEndPattern.test(coreText)) {
      addEdit(
        edits,
        createEdit({
          type: "missing-punctuation",
          start: coreEnd,
          end: coreEnd,
          replacement: ".",
          text,
          priority: 3,
        })
      );
    }
  }

  return removeOverlappingEdits(edits);
};

export const applyTextEdit = (text, segments, edit) => {
  const nextText = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
  const normalizedSegments = normalizeTranscriptSegments(segments || []);
  let position = 0;
  let applied = false;
  const nextSegments = normalizedSegments
    .map((segment) => {
      const segmentText = getTranscriptSegmentText(segment);
      const source = getTranscriptSegmentSource(segment);
      const segmentEnd = position + segmentText.length;
      const startsInside = edit.start >= position && edit.start <= segmentEnd;
      const endsInside = edit.end >= position && edit.end <= segmentEnd;

      if (!applied && startsInside && endsInside) {
        const localStart = edit.start - position;
        const localEnd = edit.end - position;
        applied = true;
        position = segmentEnd;

        return {
          text:
            segmentText.slice(0, localStart) +
            edit.replacement +
            segmentText.slice(localEnd),
          source,
        };
      }

      position = segmentEnd;
      return { text: segmentText, source };
    })
    .filter((segment) => segment.text);

  return {
    text: nextText,
    segments: applied
      ? nextSegments
      : updateTranscriptSegmentsForEdit(
          normalizedSegments,
          text,
          nextText,
          "dictation"
        ),
  };
};

export const applyTextEdits = (text, segments, edits) => {
  const orderedEdits = [...edits].sort(
    (firstEdit, secondEdit) =>
      secondEdit.start - firstEdit.start || secondEdit.end - firstEdit.end
  );
  let currentText = text;
  let currentSegments = segments;

  orderedEdits.forEach((edit) => {
    const result = applyTextEdit(currentText, currentSegments, edit);
    currentText = result.text;
    currentSegments = result.segments;
  });

  return {
    text: currentText,
    segments: currentSegments,
  };
};
