import React, { useEffect, useRef, useState } from "react";
import { connect } from "react-redux";
import {
  updateFinalTranscript,
  updateInterimTranscript,
} from "../../actions/transcriptActions";
import {
  getTranscriptSegmentSource,
  getTranscriptSegmentText,
  transcriptSegmentsToText,
} from "../../utils/transcriptSegments";

const renderTextWithEditPreview = (
  text,
  segmentStart,
  previewRange,
  keyPrefix,
  previewRenderState
) => {
  if (!previewRange || !text) {
    return text;
  }

  const previewStart = Math.max(0, previewRange.start || 0);
  const previewEnd = Math.max(previewStart, previewRange.end ?? previewStart);
  const segmentEnd = segmentStart + text.length;
  const isInsertionPreview = previewStart === previewEnd;
  const overlapsPreview = isInsertionPreview
    ? previewStart >= segmentStart && previewStart <= segmentEnd
    : previewStart < segmentEnd && previewEnd > segmentStart;

  if (
    !overlapsPreview ||
    (isInsertionPreview && previewRenderState.renderedInsertion)
  ) {
    return text;
  }

  const localStart = Math.max(0, Math.min(text.length, previewStart - segmentStart));
  const localEnd = isInsertionPreview
    ? localStart
    : Math.max(localStart, Math.min(text.length, previewEnd - segmentStart));
  const beforePreview = text.slice(0, localStart);
  const previewText = text.slice(localStart, localEnd);
  const afterPreview = text.slice(localEnd);

  if (isInsertionPreview) {
    previewRenderState.renderedInsertion = true;
  }

  return [
    beforePreview && (
      <React.Fragment key={`${keyPrefix}-before`}>
        {beforePreview}
      </React.Fragment>
    ),
    <span
      key={`${keyPrefix}-preview`}
      className={`transcript-edit-preview ${
        isInsertionPreview ? "transcript-edit-preview-zero" : ""
      }`}
    >
      {previewText}
    </span>,
    afterPreview && (
      <React.Fragment key={`${keyPrefix}-after`}>
        {afterPreview}
      </React.Fragment>
    ),
  ].filter(Boolean);
};

const TranscriptTextArea = ({
  finalTranscript,
  interimTranscript,
  isListening,
  transcriptSegments,
  highlightSegmentsEnabled,
  highlightContrastEnabled,
  caretVisible,
  editorialEditPreview,
  updateFinalTranscript,
  updateInterimTranscript,
}) => {
  const highlightRef = useRef(null);
  const textAreaRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const programmaticScrollRef = useRef(false);
  const previewScrollBackupRef = useRef(null);
  const [isTextAreaFocused, setIsTextAreaFocused] = useState(false);
  const displayValue = finalTranscript + interimTranscript;
  const segmentsMatchTranscript =
    transcriptSegments.length > 0 &&
    transcriptSegmentsToText(transcriptSegments) === finalTranscript;
  const hasManualSegments = transcriptSegments.some(
    (segment) => getTranscriptSegmentSource(segment) === "manual"
  );
  const shouldRenderSegments =
    segmentsMatchTranscript && (highlightSegmentsEnabled || hasManualSegments);
  const dictationSegmentIndexes = new Map();
  let dictationSegmentCount = 0;
  let latestDictationSegmentIndex = -1;

  transcriptSegments.forEach((segment, index) => {
    if (getTranscriptSegmentSource(segment) === "dictation") {
      dictationSegmentIndexes.set(index, dictationSegmentCount);
      dictationSegmentCount += 1;
      latestDictationSegmentIndex = index;
    }
  });

  const syncScroll = (scrollTop) => {
    if (highlightRef.current) {
      highlightRef.current.scrollTop = scrollTop;
    }
  };

  const textAreaOnChange = (e) => {
    const nextValue = e.target.value;

    if (!interimTranscript) {
      updateFinalTranscript(nextValue);
      return;
    }

    if (nextValue.endsWith(interimTranscript)) {
      updateFinalTranscript(nextValue.slice(0, -interimTranscript.length));
    } else {
      updateFinalTranscript(nextValue);
      updateInterimTranscript("");
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;

    if (programmaticScrollRef.current) {
      programmaticScrollRef.current = false;
      syncScroll(scrollTop);
      return;
    }

    stickToBottomRef.current = scrollHeight - scrollTop - clientHeight < 24;

    if (editorialEditPreview) {
      previewScrollBackupRef.current = null;
    }

    syncScroll(scrollTop);
  };

  useEffect(() => {
    const textArea = textAreaRef.current;

    if (!textArea) {
      return;
    }

    if (stickToBottomRef.current) {
      textArea.scrollTop = textArea.scrollHeight;
    }

    syncScroll(textArea.scrollTop);
  }, [displayValue]);


  useEffect(() => {
    const textArea = textAreaRef.current;
    const highlight = highlightRef.current;

    if (!textArea || !highlight) {
      return undefined;
    }

    if (!editorialEditPreview) {
      if (previewScrollBackupRef.current !== null) {
        programmaticScrollRef.current = true;
        textArea.scrollTop = previewScrollBackupRef.current;
        syncScroll(textArea.scrollTop);
        previewScrollBackupRef.current = null;
      }

      return undefined;
    }

    if (previewScrollBackupRef.current === null) {
      previewScrollBackupRef.current = textArea.scrollTop;
    }

    const animationFrame = window.requestAnimationFrame(() => {
      const previewElement = highlight.querySelector(".transcript-edit-preview");

      if (!previewElement) {
        return;
      }

      const targetTop = previewElement.offsetTop;
      const targetHeight = previewElement.offsetHeight || 27;
      const nextScrollTop = Math.max(
        0,
        targetTop - textArea.clientHeight / 2 + targetHeight / 2
      );

      programmaticScrollRef.current = true;
      textArea.scrollTop = nextScrollTop;
      syncScroll(nextScrollTop);
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [editorialEditPreview, finalTranscript]);

  const previewRenderState = { renderedInsertion: false };
  let transcriptPosition = 0;
  const renderedTranscriptSegments = shouldRenderSegments
    ? transcriptSegments.map((segment, index) => {
        const segmentText = getTranscriptSegmentText(segment);
        const segmentStart = transcriptPosition;
        transcriptPosition += segmentText.length;

        return (
          <span
            key={index}
            className={`transcript-segment ${
              getTranscriptSegmentSource(segment) === "manual"
                ? "transcript-segment-manual"
                : highlightSegmentsEnabled
                ? dictationSegmentIndexes.get(index) % 2 === 0
                  ? "transcript-segment-even"
                  : "transcript-segment-odd"
                : "transcript-segment-plain"
            } ${
              highlightSegmentsEnabled &&
              isListening &&
              index === latestDictationSegmentIndex
                ? "transcript-segment-latest"
                : ""
            }`}
          >
            {renderTextWithEditPreview(
              segmentText,
              segmentStart,
              editorialEditPreview,
              `segment-${index}`,
              previewRenderState
            )}
          </span>
        );
      })
    : null;

  return (
    <div className="transcript-editor">
      <div
        ref={highlightRef}
        className={`transcript-highlight ${
          highlightSegmentsEnabled ? "transcript-highlight-enabled" : ""
        } ${
          highlightSegmentsEnabled && highlightContrastEnabled
            ? "transcript-highlight-high-contrast"
            : ""
        }`}
        aria-hidden="true"
      >
        {shouldRenderSegments
          ? renderedTranscriptSegments
          : renderTextWithEditPreview(
              finalTranscript,
              0,
              editorialEditPreview,
              "plain-transcript",
              previewRenderState
            )}
        {interimTranscript && (
          <span className="interim-inline">{interimTranscript}</span>
        )}
        {caretVisible && isListening && !isTextAreaFocused && (
          <span className="transcript-caret" aria-hidden="true" />
        )}
      </div>
      <textarea
        ref={textAreaRef}
        name="transcript-text-name"
        className="transcript-text"
        value={displayValue}
        onChange={textAreaOnChange}
        onScroll={handleScroll}
        onFocus={() => setIsTextAreaFocused(true)}
        onBlur={() => setIsTextAreaFocused(false)}
      />
    </div>
  );
};

const mapStateToProps = (state) => {
  return {
    finalTranscript: state.transcript.finalTranscript,
    interimTranscript: state.transcript.interimTranscript,
    isListening: state.transcript.isListening,
    transcriptSegments: state.transcript.transcriptSegments,
    highlightSegmentsEnabled: state.transcript.highlightSegmentsEnabled,
    highlightContrastEnabled: state.transcript.highlightContrastEnabled,
    caretVisible: state.transcript.caretVisible,
  editorialEditPreview: state.transcript.editorialEditPreview,
  };
};

const mapDispatchToProps = {
  updateFinalTranscript,
  updateInterimTranscript,
};

export default connect(mapStateToProps, mapDispatchToProps)(TranscriptTextArea);
