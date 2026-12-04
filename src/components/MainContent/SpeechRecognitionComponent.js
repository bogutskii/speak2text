import React, { useEffect, useCallback, useRef } from "react";
import { connect } from "react-redux";
import TranscriptTextArea from "./TranscriptTextArea";
import {
  undoCommandsByLanguage,
  capitalizeCommandsByLanguage,
  universalUndoCommands,
  universalCapitalizeCommands,
  paragraphCommandsByLanguage,
  indentCommandsByLanguage,
  universalParagraphCommands,
  universalIndentCommands,
  parseVoiceCommandList,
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

const PAUSE_FINALIZE_TIMEOUT_MS = 750;

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getUndoCommands = (language, customCommand) =>
  [
    ...new Set(
      [
        ...universalUndoCommands,
        ...(getLocalizedEntry(undoCommandsByLanguage, language) || []),
        ...parseVoiceCommandList(customCommand),
      ]
        .map((command) => (command || "").trim())
        .filter(Boolean)
    ),
  ].sort((first, second) => second.length - first.length);

const getCapitalizeCommands = (language, customCommand) =>
  [
    ...new Set(
      [
        ...universalCapitalizeCommands,
        ...(getLocalizedEntry(capitalizeCommandsByLanguage, language) || []),
        ...parseVoiceCommandList(customCommand),
      ]
        .map((command) => (command || "").trim())
        .filter(Boolean)
    ),
  ].sort((first, second) => second.length - first.length);

const getParagraphCommands = (language, customCommand) =>
  [
    ...new Set(
      [
        ...universalParagraphCommands,
        ...(getLocalizedEntry(paragraphCommandsByLanguage, language) || []),
        ...parseVoiceCommandList(customCommand),
      ]
        .map((command) => (command || "").trim())
        .filter(Boolean)
    ),
  ].sort((first, second) => second.length - first.length);

const getIndentCommands = (language, customCommand) =>
  [
    ...new Set(
      [
        ...universalIndentCommands,
        ...(getLocalizedEntry(indentCommandsByLanguage, language) || []),
        ...parseVoiceCommandList(customCommand),
      ]
        .map((command) => (command || "").trim())
        .filter(Boolean)
    ),
  ].sort((first, second) => second.length - first.length);

const getVoiceCommands = (
  language,
  customUndoCommand,
  customParagraphCommand,
  customIndentCommand,
  customCapitalizeCommand
) => [
  ...getUndoCommands(language, customUndoCommand).map((command) => ({
    type: "undo",
    command,
  })),
  ...getCapitalizeCommands(language, customCapitalizeCommand).map((command) => ({
    type: "capitalize",
    command,
  })),
  ...getParagraphCommands(language, customParagraphCommand).map((command) => ({
    type: "paragraph",
    command,
  })),
  ...getIndentCommands(language, customIndentCommand).map((command) => ({
    type: "indent",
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

const stripConsumedInterimCommand = (transcript, consumedCommand) => {
  if (!consumedCommand?.command) {
    return transcript;
  }

  const match = createVoiceCommandRegex(consumedCommand.command).exec(transcript);

  if (!match) {
    return transcript;
  }

  const commandStart = match.index + match[1].length;

  if (transcript.slice(0, commandStart).trim() !== "") {
    return transcript;
  }

  const commandEnd = commandStart + match[2].length;

  return transcript.slice(commandEnd).replace(/^\s+/u, "");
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
      earliestMatch = { type, start, end, command };
    }
  });

  return earliestMatch;
};

const cleanTextAfterCommandRemoval = (text) =>
  text
    .replace(/(?:^|\s)[\p{P}\p{S}]+(?=\s|$)/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalizeVoiceCommandText = (text) =>
  (text || "").replace(/\s+/g, " ").trim().toLowerCase();

const findExactVoiceCommand = (text, commands) => {
  const normalizedText = normalizeVoiceCommandText(text);

  return commands.find(
    ({ command }) => normalizeVoiceCommandText(command) === normalizedText
  );
};

const removeExpiredConsumedVoiceCommands = (consumedCommands) => {
  const now = Date.now();

  return consumedCommands.filter(
    ({ timestamp }) => now - timestamp < 6000
  );
};

const getTranscriptOperations = (
  text,
  language,
  customUndoCommand,
  customParagraphCommand,
  customIndentCommand,
  customCapitalizeCommand
) => {
  const commands = getVoiceCommands(
    language,
    customUndoCommand,
    customParagraphCommand,
    customIndentCommand,
    customCapitalizeCommand
  );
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
        operations.push({ type: "undo", command: match.command });
      }
    } else if (match.type === "capitalize") {
      if (beforeCommand) {
        operations.push({ type: "append", text: beforeCommand });
      }

      operations.push({ type: "capitalize", command: match.command });
    } else if (match.type === "paragraph" || match.type === "indent") {
      if (beforeCommand) {
        operations.push({ type: "append", text: beforeCommand });
      }

      operations.push({ type: match.type, command: match.command });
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
  interimTranscript,
  currentRecognitionLanguage,
  rules,
  voiceUndoEnabled,
  voiceUndoCommand,
  voiceParagraphCommand,
  voiceIndentCommand,
  voiceCapitalizeCommand,
  autocorrect,
  interfaceLanguage,
}) {
  const consumedVoiceCommandsRef = useRef([]);
  const consumedInterimResultRef = useRef(null);
  const interimTranscriptRef = useRef("");
  const pauseFinalizeTimeoutRef = useRef(null);

  useEffect(() => {
    interimTranscriptRef.current = interimTranscript;
  }, [interimTranscript]);

  const clearPauseFinalizeTimeout = useCallback(() => {
    if (pauseFinalizeTimeoutRef.current) {
      window.clearTimeout(pauseFinalizeTimeoutRef.current);
      pauseFinalizeTimeoutRef.current = null;
    }
  }, []);

  const schedulePauseFinalizeTimeout = useCallback(() => {
    clearPauseFinalizeTimeout();

    if (!recognition || !isListening) {
      return;
    }

    pauseFinalizeTimeoutRef.current = window.setTimeout(() => {
      pauseFinalizeTimeoutRef.current = null;

      if (!isListening) {
        return;
      }

      try {
        recognition.stop();
      } catch (error) {}
    }, PAUSE_FINALIZE_TIMEOUT_MS);
  }, [clearPauseFinalizeTimeout, isListening]);

  const consumeFinalVoiceCommand = useCallback((type, command) => {
    consumedVoiceCommandsRef.current = removeExpiredConsumedVoiceCommands(
      consumedVoiceCommandsRef.current
    );

    const normalizedCommand = normalizeVoiceCommandText(command);
    const consumedIndex = consumedVoiceCommandsRef.current.findIndex(
      (consumedCommand) =>
        consumedCommand.type === type &&
        consumedCommand.command === normalizedCommand
    );

    if (consumedIndex === -1) {
      return false;
    }

    consumedVoiceCommandsRef.current.splice(consumedIndex, 1);
    return true;
  }, []);

  const commitRecognizedText = useCallback(
    (transcript) => {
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

      const operations = voiceUndoEnabled
        ? getTranscriptOperations(
            transcript,
            currentRecognitionLanguage,
            voiceUndoCommand,
            voiceParagraphCommand,
            voiceIndentCommand,
            voiceCapitalizeCommand
          )
        : [{ type: "append", text: transcript }];

      operations.forEach((operation, operationIndex) => {
        if (operation.type === "undo") {
          if (!consumeFinalVoiceCommand("undo", operation.command)) {
            undoLastTranscriptSegment();
          }
        } else if (operation.type === "capitalize") {
          if (!consumeFinalVoiceCommand("capitalize", operation.command)) {
            setCapitalizeNext(true);
          }
        } else if (operation.type === "paragraph") {
          if (!consumeFinalVoiceCommand("paragraph", operation.command)) {
            appendFinalTranscript("\n");
          }
        } else if (operation.type === "indent") {
          if (!consumeFinalVoiceCommand("indent", operation.command)) {
            appendFinalTranscript("\t");
          }
        } else if (operation.text) {
          const nextOperation = operations[operationIndex + 1];
          const separator =
            nextOperation &&
            (nextOperation.type === "paragraph" ||
              nextOperation.type === "indent")
              ? ""
              : " ";

          appendFinalTranscript(
            `${filterByRule(operation.text)}${separator}`
          );
        }
      });
    },
    [
      appendFinalTranscript,
      undoLastTranscriptSegment,
      setCapitalizeNext,
      consumeFinalVoiceCommand,
      currentRecognitionLanguage,
      rules,
      voiceUndoEnabled,
      voiceUndoCommand,
      voiceParagraphCommand,
      voiceIndentCommand,
      voiceCapitalizeCommand,
      autocorrect,
    ]
  );

  const handleResult = useCallback(
    (event) => {
      let currentInterimTranscript = "";
      let hasFinalResult = false;
      let hasInterimResult = false;
      let consumedInterimVoiceCommand = false;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const recognitionResult = event.results[i];
        const rawTranscript = recognitionResult[0].transcript;
        let transcript = rawTranscript;
        // updateInterimTranscript(transcript);

        if (recognitionResult.isFinal) {
          consumedInterimResultRef.current = null;
          commitRecognizedText(transcript);

          hasFinalResult = true;
          // setTimeout(() => {
          //   updateInterimTranscript("");
          // }, 1000);
        } else {
          const exactVoiceCommand = voiceUndoEnabled
            ? findExactVoiceCommand(
                transcript,
                getVoiceCommands(
                  currentRecognitionLanguage,
                  voiceUndoCommand,
                  voiceParagraphCommand,
                  voiceIndentCommand,
                  voiceCapitalizeCommand
                )
              )
            : null;
          const normalizedTranscript = normalizeVoiceCommandText(transcript);
          const previousConsumption = consumedInterimResultRef.current;
          const isContinuingConsumedInterim = Boolean(
            exactVoiceCommand &&
              previousConsumption &&
              (previousConsumption.result === recognitionResult ||
                (previousConsumption.transcript === normalizedTranscript &&
                  Date.now() - previousConsumption.timestamp < 700))
          );

          if (exactVoiceCommand) {
            consumedInterimVoiceCommand = true;

            if (!isContinuingConsumedInterim) {
              consumedInterimResultRef.current = {
                result: recognitionResult,
                transcript: normalizedTranscript,
                command: exactVoiceCommand.command,
                timestamp: Date.now(),
              };
              consumedVoiceCommandsRef.current = [
                ...removeExpiredConsumedVoiceCommands(
                  consumedVoiceCommandsRef.current
                ),
                {
                  type: exactVoiceCommand.type,
                  command: normalizeVoiceCommandText(exactVoiceCommand.command),
                  timestamp: Date.now(),
                },
              ].slice(-10);

              if (exactVoiceCommand.type === "undo") {
                undoLastTranscriptSegment();
              } else if (exactVoiceCommand.type === "capitalize") {
                setCapitalizeNext(true);
              } else if (exactVoiceCommand.type === "paragraph") {
                appendFinalTranscript("\n");
              } else if (exactVoiceCommand.type === "indent") {
                appendFinalTranscript("\t");
              }
            }
          } else {
            const consumedCommand = consumedInterimResultRef.current;
            const canStripConsumedCommand = Boolean(
              consumedCommand &&
                (consumedCommand.result === recognitionResult ||
                  Date.now() - consumedCommand.timestamp < 2500)
            );

            transcript = stripConsumedInterimCommand(
              transcript,
              canStripConsumedCommand ? consumedCommand : null
            );

            if (transcript) {
              currentInterimTranscript += transcript;
              hasInterimResult = true;
            }
          }
        }
      }

      if (hasFinalResult) {
        setMicrophoneError(false);
      }

      if (hasInterimResult) {
        interimTranscriptRef.current = currentInterimTranscript;
        updateInterimTranscript(currentInterimTranscript);
        schedulePauseFinalizeTimeout();
      } else if (hasFinalResult) {
        clearPauseFinalizeTimeout();
        interimTranscriptRef.current = "";
        updateInterimTranscript("");
      } else if (consumedInterimVoiceCommand) {
        interimTranscriptRef.current = "";
        updateInterimTranscript("");
        schedulePauseFinalizeTimeout();
      }
    },
    [
      appendFinalTranscript,
      undoLastTranscriptSegment,
      updateInterimTranscript,
      setMicrophoneError,
      setCapitalizeNext,
      currentRecognitionLanguage,
      voiceUndoEnabled,
      voiceUndoCommand,
      voiceParagraphCommand,
      voiceIndentCommand,
      voiceCapitalizeCommand,
      commitRecognizedText,
      clearPauseFinalizeTimeout,
      schedulePauseFinalizeTimeout,
    ]
  );

  const finalizePendingInterimTranscript = useCallback(() => {
    const pendingInterimTranscript = interimTranscriptRef.current;

    if (!pendingInterimTranscript) {
      return;
    }

    commitRecognizedText(pendingInterimTranscript);
    interimTranscriptRef.current = "";
    updateInterimTranscript("");
  }, [commitRecognizedText, updateInterimTranscript]);

  const handleEnd = useCallback(() => {
    clearPauseFinalizeTimeout();
    finalizePendingInterimTranscript();
    consumedInterimResultRef.current = null;
    consumedVoiceCommandsRef.current = [];

    if (isListening && recognition) {
      window.setTimeout(() => {
        try {
          recognition.start();
        } catch (error) {}
      }, 0);
    }
  }, [isListening, finalizePendingInterimTranscript, clearPauseFinalizeTimeout]);

  const handleSpeechEnd = useCallback(() => {
    if (
      !recognition ||
      !isListening ||
      (!interimTranscriptRef.current && !consumedInterimResultRef.current)
    ) {
      return;
    }

    try {
      recognition.stop();
    } catch (error) {}
  }, [isListening]);

  const handleError = useCallback(() => {
    setMicrophoneError(true);
  }, [setMicrophoneError]);

  useEffect(() => clearPauseFinalizeTimeout, [clearPauseFinalizeTimeout]);

  useEffect(() => {
    if (!recognition) {
      return undefined;
    }

    recognition.onresult = handleResult;
    recognition.onend = handleEnd;
    recognition.onspeechend = handleSpeechEnd;
    recognition.onnomatch = handleError;
    recognition.onerror = handleError;

    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onspeechend = null;
      recognition.onnomatch = null;
      recognition.onerror = null;
    };
  }, [handleResult, handleEnd, handleSpeechEnd, handleError]);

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
  interimTranscript: state.transcript.interimTranscript,
  microphoneError: state.transcript.microphoneError,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  rules: state.rulesControl,
  autocorrect: state.transcript.autocorrect,
  voiceUndoEnabled: state.transcript.voiceUndoEnabled,
  voiceUndoCommand: state.transcript.voiceUndoCommand,
  voiceParagraphCommand: state.transcript.voiceParagraphCommand,
  voiceIndentCommand: state.transcript.voiceIndentCommand,
  voiceCapitalizeCommand: state.transcript.voiceCapitalizeCommand,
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
