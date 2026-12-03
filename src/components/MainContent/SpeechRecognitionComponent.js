import React, { useEffect, useCallback } from "react";
import { connect } from "react-redux";
import TranscriptTextArea from "./TranscriptTextArea";
import {
  updateFinalTranscript,
  updateInterimTranscript,
  setMicrophoneError,
} from "../../actions/transcriptActions";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = true;
}

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function SpeechRecognitionComponent({
  updateFinalTranscript,
  updateInterimTranscript,
  setMicrophoneError,
  isListening,
  interimTranscript,
  finalTranscript,
  currentRecognitionLanguage,
  rules,
}) {
  const handleResult = useCallback(
    (event) => {
      const filterByRule = (text) => {
        (rules[currentRecognitionLanguage] || []).forEach((rule) => {
          if (rule.active) {
            const regex = new RegExp(
              `(^|\\s)${escapeRegExp(rule.name)}(?=\\s|[.,!?;:]|$)`,
              "gi"
            );
            text = text.replace(
              regex,
              (match, prefix) => `${prefix}${rule.symbol}`
            );
          }
        });
        return text;
      };

      let updatedFinalTranscript = finalTranscript;
      let hasFinalResult = false;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        // updateInterimTranscript(transcript);

        if (event.results[i].isFinal) {
          updatedFinalTranscript += `${filterByRule(transcript)} `;
          hasFinalResult = true;
          // setTimeout(() => {
          //   updateInterimTranscript("");
          // }, 1000);
        }
      }

      if (hasFinalResult) {
        updateFinalTranscript(updatedFinalTranscript);
        setMicrophoneError(false);
      }
    },
    [
      updateFinalTranscript,
      finalTranscript,
      setMicrophoneError,
      currentRecognitionLanguage,
      rules,
    ]
  );

  const handleEnd = useCallback(() => {
    if (isListening && recognition) {
      recognition.start();
    }
  }, [isListening]);

  const handleError = useCallback(() => {
    setMicrophoneError(true);
  }, [setMicrophoneError]);

  useEffect(() => {
    if (!recognition) {
      return undefined;
    }

    recognition.onresult = handleResult;
    recognition.onend = handleEnd;
    recognition.onnomatch = handleError;
    recognition.onerror = handleError;

    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onnomatch = null;
      recognition.onerror = null;
    };
  }, [handleResult, handleEnd, handleError]);

  useEffect(() => {
    if (!recognition) {
      return;
    }

    const startRecognition = () => {
      try {
        recognition.start();
      } catch (error) {}
    };
    if (isListening) {
      if (recognition.abort) {
        recognition.abort();
      }
      recognition.lang = currentRecognitionLanguage;
      startRecognition();
    } else {
      recognition.stop();
    }
  }, [isListening, currentRecognitionLanguage]);

  return (
    <div>
      <TranscriptTextArea />
      {!recognition && (
        <div className="microphone-error">
          Speech recognition is not supported in this browser.
        </div>
      )}
      { <div className="interim-transcript">{interimTranscript}</div> }
    </div>
  );
}

const mapStateToProps = (state) => ({
  isListening: state.transcript.isListening,
  microphoneError: state.transcript.microphoneError,
  interimTranscript: state.transcript.interimTranscript,
  finalTranscript: state.transcript.finalTranscript,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  rules: state.rulesControl,
  autocorrect: state.transcript.autocorrect,
});

const mapDispatchToProps = {
  updateFinalTranscript,
  updateInterimTranscript,
  setMicrophoneError,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(SpeechRecognitionComponent);
