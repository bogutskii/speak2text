/* eslint-disable no-useless-escape */
import { recognitionLanguages } from "../constants/recognitionLanguages";
import englishTranslations from "../lang/translations_en.json";
import { undoCommandsByLanguage } from "../constants/voiceCommands";

export const HOTKEY_SETTINGS_STORAGE_KEY = "speak2text-hotkey-settings";
export const VOICE_UNDO_COMMAND_STORAGE_KEY = "speak2text-custom-undo-command";
export const FAVORITE_RECOGNITION_LANGUAGES_STORAGE_KEY =
  "speak2text-favorite-recognition-languages";

const defaultVoiceUndoCommand = null;

const loadVoiceUndoCommand = () => {
  if (typeof window === "undefined") {
    return defaultVoiceUndoCommand;
  }

  try {
    return (
      window.localStorage.getItem(VOICE_UNDO_COMMAND_STORAGE_KEY) ||
      defaultVoiceUndoCommand
    );
  } catch (error) {
    return defaultVoiceUndoCommand;
  }
};

const defaultHotkeys = {
  startStop: { key: "1", enabled: true },
  reset: { key: "2", enabled: true },
  undo: { key: "3", enabled: true },
  copy: { key: "4", enabled: false },
};

const loadHotkeySettings = () => {
  const fallback = {
    hotkeysEnabled: true,
    hotkeys: defaultHotkeys,
  };

  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const savedSettings = JSON.parse(
      window.localStorage.getItem(HOTKEY_SETTINGS_STORAGE_KEY)
    );

    if (!savedSettings) {
      return fallback;
    }

    const usedKeys = new Set();
    const hotkeys = Object.keys(defaultHotkeys).reduce((result, actionName) => {
      const defaultBinding = defaultHotkeys[actionName];
      const savedBinding = savedSettings.hotkeys?.[actionName] || {};
      let key = /^[0-9]$/.test(savedBinding.key)
        ? savedBinding.key
        : defaultBinding.key;

      if (usedKeys.has(key)) {
        key = Object.keys(defaultHotkeys)
          .map((name) => defaultHotkeys[name].key)
          .find((defaultKey) => !usedKeys.has(defaultKey)) || defaultBinding.key;
      }

      usedKeys.add(key);
      result[actionName] = {
        key,
        enabled:
          typeof savedBinding.enabled === "boolean"
            ? savedBinding.enabled
            : defaultBinding.enabled,
      };
      return result;
    }, {});

    return {
      hotkeysEnabled:
        typeof savedSettings.hotkeysEnabled === "boolean"
          ? savedSettings.hotkeysEnabled
          : fallback.hotkeysEnabled,
      hotkeys,
    };
  } catch (error) {
    return fallback;
  }
};

const loadFavoriteRecognitionLanguages = () => {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedFavorites = JSON.parse(
      window.localStorage.getItem(FAVORITE_RECOGNITION_LANGUAGES_STORAGE_KEY)
    );
    const validCodes = new Set(recognitionLanguages.map((language) => language.code));
    const canonicalCodesByBaseLanguage = new Map(
      recognitionLanguages.map((language) => [
        language.code.split("-")[0].toLowerCase(),
        language.code,
      ])
    );

    if (!Array.isArray(savedFavorites)) {
      return [];
    }

    return [
      ...new Set(
        savedFavorites
          .map((code) => {
            if (validCodes.has(code)) {
              return code;
            }

            const baseLanguage = String(code || "").split("-")[0].toLowerCase();
            return canonicalCodesByBaseLanguage.get(baseLanguage);
          })
          .filter(Boolean)
      ),
    ];
  } catch (error) {
    return [];
  }
};


const standardUndoCommands = new Set(
  Object.values(undoCommandsByLanguage)
    .flat()
    .map((command) => command.trim().toLowerCase())
);

const isStandardUndoCommand = (command) =>
  Boolean(command) && standardUndoCommands.has(command.trim().toLowerCase());

const persistedHotkeySettings = loadHotkeySettings();

const initialState = {
  finalTranscript: "",
  interimTranscript: "",
  copiedToClipboard: false,
  isListening: false,
  microphoneError: false,
  currentRecognitionLanguage: "ru-RU",
  autocorrect: false,
  voiceUndoEnabled: false,
  voiceUndoCommand: loadVoiceUndoCommand(),
  capitalizeNext: false,
  highlightSegmentsEnabled: false,
  hotkeysEnabled: persistedHotkeySettings.hotkeysEnabled,
  hotkeys: persistedHotkeySettings.hotkeys,
  transcriptSegments: [],
  transcriptUndoStack: [],
  recognitionLanguage: recognitionLanguages,
  favoriteRecognitionLanguages: loadFavoriteRecognitionLanguages(),
  currentInterfaceLanguage: "en",
  interfaceLanguage: englishTranslations,
};

const capitalizeFirstLetter = (text) => {
  const letterIndex = text.search(/\p{L}/u);

  if (letterIndex === -1) {
    return text;
  }

  return (
    text.slice(0, letterIndex) +
    text[letterIndex].toUpperCase() +
    text.slice(letterIndex + 1)
  );
};

const appendTranscriptSegment = (
  segments,
  previousTranscript,
  nextTranscript
) => {
  if (segments.join("") !== previousTranscript) {
    return [];
  }

  let prefixLength = 0;
  const maxPrefixLength = Math.min(
    previousTranscript.length,
    nextTranscript.length
  );

  while (
    prefixLength < maxPrefixLength &&
    previousTranscript[prefixLength] === nextTranscript[prefixLength]
  ) {
    prefixLength += 1;
  }

  const adjustedSegments = [];
  let position = 0;

  segments.forEach((segment) => {
    const segmentEnd = position + segment.length;

    if (segmentEnd <= prefixLength) {
      adjustedSegments.push(segment);
    } else if (position < prefixLength) {
      adjustedSegments.push(segment.slice(0, prefixLength - position));
    }

    position = segmentEnd;
  });

  const addedSegment = nextTranscript.slice(prefixLength);

  if (addedSegment) {
    adjustedSegments.push(addedSegment);
  }

  return adjustedSegments;
};

const transcriptReducer = (state = initialState, action) => {
  switch (action.type) {
    case "UPDATE_FINAL_TRANSCRIPT": {
      const text = state.autocorrect
        ? Autocorrect(action.payload)
        : action.payload;

      return {
        ...state,
        finalTranscript: text,
        transcriptSegments: text ? [text] : [],
        transcriptUndoStack: [],
        capitalizeNext: false,
      };
    }
    case "APPEND_FINAL_TRANSCRIPT": {
      const previousTranscript = state.finalTranscript;
      const segment = state.capitalizeNext
        ? capitalizeFirstLetter(action.payload)
        : action.payload;
      const nextTranscript = state.autocorrect
        ? Autocorrect(previousTranscript + segment)
        : previousTranscript + segment;

      return {
        ...state,
        finalTranscript: nextTranscript,
        capitalizeNext: false,
        transcriptUndoStack: [
          ...state.transcriptUndoStack,
          {
            finalTranscript: previousTranscript,
            transcriptSegments: state.transcriptSegments,
          },
        ].slice(-50),
        transcriptSegments: appendTranscriptSegment(
          state.transcriptSegments,
          previousTranscript,
          nextTranscript
        ),
      };
    }
    case "UNDO_LAST_TRANSCRIPT_SEGMENT": {
      if (state.transcriptUndoStack.length === 0) {
        return state;
      }

      const previousState =
        state.transcriptUndoStack[state.transcriptUndoStack.length - 1];

      return {
        ...state,
        finalTranscript: previousState.finalTranscript,
        transcriptSegments: previousState.transcriptSegments,
        transcriptUndoStack: state.transcriptUndoStack.slice(0, -1),
      };
    }
    case "UPDATE_INTERIM_TRANSCRIPT":
      return { ...state, interimTranscript: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_RECOGNITION_LANGUAGE":
      return {
        ...state,
        currentRecognitionLanguage: action.payload,
        voiceUndoCommand: isStandardUndoCommand(state.voiceUndoCommand)
          ? null
          : state.voiceUndoCommand,
      };
    case "TOGGLE_RECOGNITION_LANGUAGE_FAVORITE": {
      const isFavorite = state.favoriteRecognitionLanguages.includes(
        action.payload
      );

      return {
        ...state,
        favoriteRecognitionLanguages: isFavorite
          ? state.favoriteRecognitionLanguages.filter(
              (code) => code !== action.payload
            )
          : [...state.favoriteRecognitionLanguages, action.payload],
      };
    }
    case "TOGGLE_LISTENING":
      return { ...state, isListening: !state.isListening };
    case "SET_MICROPHONE_ERROR":
      return { ...state, microphoneError: action.payload };
    case "SET_COPIED_TO_CLIPBOARD":
      return { ...state, copiedToClipboard: action.payload };
    case "SET_INTERFACE_LANGUAGE":
      return { ...state, interfaceLanguage: action.payload };
    case "SET_CURRENT_INTERFACE_LANGUAGE":
      return { ...state, currentInterfaceLanguage: action.payload };
    case "SET_AUTOCORRECT":
      return { ...state, autocorrect: action.payload };
    case "SET_VOICE_UNDO_ENABLED":
      return {
        ...state,
        voiceUndoEnabled: action.payload,
        capitalizeNext: action.payload ? state.capitalizeNext : false,
      };
    case "SET_VOICE_UNDO_COMMAND":
      return { ...state, voiceUndoCommand: action.payload };
    case "SET_CAPITALIZE_NEXT":
      return { ...state, capitalizeNext: action.payload };
    case "SET_HIGHLIGHT_SEGMENTS_ENABLED":
      return { ...state, highlightSegmentsEnabled: action.payload };
    case "SET_HOTKEYS_ENABLED":
      return { ...state, hotkeysEnabled: action.payload };
    case "UPDATE_HOTKEY": {
      const { actionName, updates } = action.payload;

      if (!state.hotkeys[actionName]) {
        return state;
      }

      return {
        ...state,
        hotkeys: {
          ...state.hotkeys,
          [actionName]: {
            ...state.hotkeys[actionName],
            ...updates,
          },
        },
      };
    }
    case "USE_AUTOCORRECT":
      const text = Autocorrect(state.finalTranscript);
      return {
        ...state,
        finalTranscript: text,
        transcriptSegments: text ? [text] : [],
        transcriptUndoStack: [],
      };
    case "RESET_TRANSCRIPT":
      return {
        ...state,
        finalTranscript: "",
        interimTranscript: "",
        isListening: false,
        microphoneError: false,
        transcriptSegments: [],
        transcriptUndoStack: [],
        capitalizeNext: false,
      };
    default:
      return state;
  }
};

const Autocorrect = (text) => {
  return text
      .replace(/ {2,}/g, " ")
      .replace(/\s([.,!?;:{}()\[\]])/g, "$1")
      .replace(/([.,!?…\\}\])])(?=[A-Za-zА-Яа-я0-9])/g, "$1 ")
      .replace(/([^s])([(\[{])/g, "$1 $2")
      .replace(/([^\s])(")/g, "$1 $2")
      .replace(/"\s*([^"]*?)\s*"/g, ' "$1" ')
      .replace(/\(\s/g, "(")
      .replace(/\{\s/g, "{")
      .replace(/\[\s/g, "[")
      .replace(/\s\)/g, ")")
      .replace(/\s\}/g, "}")
      .replace(/\s\]/g, "]");
};
  export default transcriptReducer;
