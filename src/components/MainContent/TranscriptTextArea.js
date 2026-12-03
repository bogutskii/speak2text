import React, { useEffect, useRef } from "react";
import { connect } from "react-redux";
import {
  updateFinalTranscript,
  updateInterimTranscript,
} from "../../actions/transcriptActions";

const TranscriptTextArea = ({
  finalTranscript,
  interimTranscript,
  updateFinalTranscript,
  updateInterimTranscript,
}) => {
  const highlightRef = useRef(null);
  const textAreaRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const displayValue = finalTranscript + interimTranscript;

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
    stickToBottomRef.current = scrollHeight - scrollTop - clientHeight < 24;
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

  return (
    <div className="transcript-editor">
      <div
        ref={highlightRef}
        className="transcript-highlight"
        aria-hidden="true"
      >
        {finalTranscript}
        {interimTranscript && (
          <span className="interim-inline">{interimTranscript}</span>
        )}
      </div>
      <textarea
        ref={textAreaRef}
        name="transcript-text-name"
        className="transcript-text"
        value={displayValue}
        onChange={textAreaOnChange}
        onScroll={handleScroll}
      />
    </div>
  );
};

const mapStateToProps = (state) => {
  return {
    finalTranscript: state.transcript.finalTranscript,
    interimTranscript: state.transcript.interimTranscript,
  };
};

const mapDispatchToProps = {
  updateFinalTranscript,
  updateInterimTranscript,
};

export default connect(mapStateToProps, mapDispatchToProps)(TranscriptTextArea);
