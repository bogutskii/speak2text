import React, { useEffect, useCallback } from "react";
import { connect } from "react-redux";
import TranscriptTextArea from "./TranscriptTextArea";
import {
  undoCommandsByLanguage,
  capitalizeCommandsByLanguage,
  universalUndoCommands,
  universalCapitalizeCommands,
} from "../../constants/voiceCommands";
import { getLocalizedEntry } from "../../constants/recognitionLanguages";
import {
  appendFinalTranscript,
  undoLastTranscriptSegment,
  updateInterimTranscript,
  setMicrophoneError,
  setCapitalizeNext,
} from "../../actions/transcriptActions";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = true;
  recognition.interimResults = true;
}

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getUndoCommands = (language, customCommand) =>
  [
    ...new Set(
      [
        ...universalUndoCommands,
        ...(getLocalizedEntry(undoCommandsByLanguage, language) || []),
        customCommand,
      ]
        .map((command) => (command || "").trim())
        .filter(Boolean)
    ),
  ].sort((first, second) => second.length - first.length);

const getCapitalizeCommands = (language) =>
  [
    ...new Set([
      ...universalCapitalizeCommands,
      ...(getLocalizedEntry(capitalizeCommandsByLanguage, language) || []),
    ]),
  ].sort((first, second) => second.length - first.length);

const getVoiceCommands = (language, customUndoCommand) => [
  ...getUndoCommands(language, customUndoCommand).map((command) => ({
    type: "undo",
    command,
  })),
  ...getCapitalizeCommands(language).map((command) => ({
    type: "capitalize",
    command,
  })),
];

const createVoiceCommandRegex = (command) => {
  const commandPattern = command
    .split(/\s+/)
    .map(escapeRegExp)
    .join("\\s+");

  return new RegExp(
    `(^|\\s)(${commandPattern})(?=\\s|[\\p{P}\\p{S}]|$)`,
    "iu"
  );
};

const findVoiceCommand = (text, commands) => {
  let earliestMatch = null;

  commands.forEach(({ type, command }) => {
    const match = createVoiceCommandRegex(command).exec(text);

    if (!match) {
      return;
    }

    const start = match.index + match[1].length;
    const end = start + match[2].length;

    if (
      !earliestMatch ||
      start < earliestMatch.start ||
      (start === earliestMatch.start && end > earliestMatch.end)
    ) {
      earliestMatch = { type, start, end };
    }
  });

  return earliestMatch;
};

const cleanTextAfterCommandRemoval = (text) =>
  text
    .replace(/(?:^|\s)[\p{P}\p{S}]+(?=\s|$)/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const getTranscriptOperations = (text, language, customUndoCommand) => {
  const commands = getVoiceCommands(language, customUndoCommand);
  const operations = [];
  let remainingText = text.trim();
  let iterationCount = 0;

  while (remainingText && iterationCount < 10) {
    const match = findVoiceCommand(remainingText, commands);

    if (!match) {
      operations.push({ type: "append", text: remainingText });
      break;
    }

    const beforeCommand = cleanTextAfterCommandRemoval(
      remainingText.slice(0, match.start)
    );
    const afterCommand = cleanTextAfterCommandRemoval(
      remainingText.slice(match.end)
    );

    if (match.type === "undo") {
      if (!beforeCommand) {
        operations.push({ type: "undo" });
      }
    } else if (match.type === "capitalize") {
      if (beforeCommand) {
        operations.push({ type: "append", text: beforeCommand });
      }

      operations.push({ type: "capitalize" });
    }

    remainingText = afterCommand;
    iterationCount += 1;
  }

  return operations;
};

function SpeechRecognitionComponent({
  appendFinalTranscript,
  undoLastTranscriptSegment,
  updateInterimTranscript,
  setMicrophoneError,
  setCapitalizeNext,
  isListening,
  currentRecognitionLanguage,
  rules,
  voiceUndoEnabled,
  voiceUndoCommand,
  autocorrect,
  interfaceLanguage,
}) {
  const handleResult = useCallback(
    (event) => {
      const filterByRule = (text) => {
        if (!autocorrect) {
          return text;
        }

        (getLocalizedEntry(rules, currentRecognitionLanguage) || []).forEach((rule) => {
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

      let currentInterimTranscript = "";
      let hasFinalResult = false;
      let hasInterimResult = false;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        // updateInterimTranscript(transcript);

        if (event.results[i].isFinal) {
          const operations = voiceUndoEnabled
            ? getTranscriptOperations(
                transcript,
                currentRecognitionLanguage,
                voiceUndoCommand
              )
            : [{ type: "append", text: transcript }];

          operations.forEach((operation) => {
            if (operation.type === "undo") {
              undoLastTranscriptSegment();
            } else if (operation.type === "capitalize") {
              setCapitalizeNext(true);
            } else if (operation.text) {
              appendFinalTranscript(`${filterByRule(operation.text)} `);
            }
          });

          hasFinalResult = true;
          // setTimeout(() => {
          //   updateInterimTranscript("");
          // }, 1000);
        } else {
          currentInterimTranscript += transcript;
          hasInterimResult = true;
        }
      }

      if (hasFinalResult) {
        setMicrophoneError(false);
      }

      if (hasInterimResult) {
        updateInterimTranscript(currentInterimTranscript);
      } else if (hasFinalResult) {
        updateInterimTranscript("");
      }
    },
    [
      appendFinalTranscript,
      undoLastTranscriptSegment,
      updateInterimTranscript,
      setMicrophoneError,
      setCapitalizeNext,
      currentRecognitionLanguage,
      rules,
      voiceUndoEnabled,
      voiceUndoCommand,
      autocorrect,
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
    <div className="speech-recognition-content">
      <TranscriptTextArea />
      {!recognition && (
        <div className="microphone-error">
          {interfaceLanguage.speech_not_supported}
        </div>
      )}
    </div>
  );
}

const mapStateToProps = (state) => ({
  isListening: state.transcript.isListening,
  microphoneError: state.transcript.microphoneError,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  rules: state.rulesControl,
  autocorrect: state.transcript.autocorrect,
  voiceUndoEnabled: state.transcript.voiceUndoEnabled,
  voiceUndoCommand: state.transcript.voiceUndoCommand,
  interfaceLanguage: state.transcript.interfaceLanguage,
});

const mapDispatchToProps = {
  appendFinalTranscript,
  undoLastTranscriptSegment,
  updateInterimTranscript,
  setMicrophoneError,
  setCapitalizeNext,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(SpeechRecognitionComponent);
