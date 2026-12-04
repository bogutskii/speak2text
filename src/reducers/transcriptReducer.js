/* eslint-disable no-useless-escape */
import { recognitionLanguages } from "../constants/recognitionLanguages";
import englishTranslations from "../lang/translations_en.json";
import {
  capitalizeCommandsByLanguage,
  indentCommandsByLanguage,
  paragraphCommandsByLanguage,
  parseVoiceCommandList,
  undoCommandsByLanguage,
} from "../constants/voiceCommands";
import { updateTranscriptSegmentsForEdit } from "../utils/transcriptSegments";

export const HOTKEY_SETTINGS_STORAGE_KEY = "speak2text-hotkey-settings";
export const VOICE_UNDO_COMMAND_STORAGE_KEY = "speak2text-custom-undo-command";
export const VOICE_PARAGRAPH_COMMAND_STORAGE_KEY =
  "speak2text-custom-paragraph-command";
export const VOICE_INDENT_COMMAND_STORAGE_KEY =
  "speak2text-custom-indent-command";
export const VOICE_CAPITALIZE_COMMAND_STORAGE_KEY =
  "speak2text-custom-capitalize-command";
export const FAVORITE_RECOGNITION_LANGUAGES_STORAGE_KEY =
  "speak2text-favorite-recognition-languages";

const defaultVoiceUndoCommand = null;

const loadVoiceCommand = (storageKey) => {
  if (typeof window === "undefined") {
    return defaultVoiceUndoCommand;
  }

  try {
    return window.localStorage.getItem(storageKey) || defaultVoiceUndoCommand;
  } catch (error) {
    return defaultVoiceUndoCommand;
  }
};

const loadVoiceUndoCommand = () => loadVoiceCommand(VOICE_UNDO_COMMAND_STORAGE_KEY);
const loadVoiceParagraphCommand = () =>
  loadVoiceCommand(VOICE_PARAGRAPH_COMMAND_STORAGE_KEY);
const loadVoiceIndentCommand = () =>
  loadVoiceCommand(VOICE_INDENT_COMMAND_STORAGE_KEY);
const loadVoiceCapitalizeCommand = () =>
  loadVoiceCommand(VOICE_CAPITALIZE_COMMAND_STORAGE_KEY);

const defaultHotkeys = {
  startStop: { key: "1", enabled: true },
  reset: { key: "2", enabled: true },
  undo: { key: "3", enabled: true },
  copy: { key: "4", enabled: false },
};

const loadHotkeySettings = () => {
  if (typeof window === "undefined") {
    return defaultHotkeys;
  }

  try {
    const savedSettings = JSON.parse(
      window.localStorage.getItem(HOTKEY_SETTINGS_STORAGE_KEY)
    );

    if (!savedSettings) {
      return defaultHotkeys;
    }

    const usedKeys = new Set();
    const legacyHotkeysEnabled = savedSettings.hotkeysEnabled !== false;

    return Object.keys(defaultHotkeys).reduce((result, actionName) => {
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
          legacyHotkeysEnabled &&
          (typeof savedBinding.enabled === "boolean"
            ? savedBinding.enabled
            : defaultBinding.enabled),
      };
      return result;
    }, {});
  } catch (error) {
    return defaultHotkeys;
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


const createStandardCommandSet = (commandsByLanguage) =>
  new Set(
    Object.values(commandsByLanguage)
      .flat()
      .map((command) => command.trim().toLowerCase())
  );

const standardUndoCommands = createStandardCommandSet(undoCommandsByLanguage);
const standardParagraphCommands = createStandardCommandSet(
  paragraphCommandsByLanguage
);
const standardIndentCommands = createStandardCommandSet(indentCommandsByLanguage);
const standardCapitalizeCommands = createStandardCommandSet(
  capitalizeCommandsByLanguage
);

const isSingleStandardCommand = (command, standardCommands) => {
  const commands = parseVoiceCommandList(command);

  return (
    commands.length === 1 &&
    standardCommands.has(commands[0].toLowerCase())
  );
};

const persistedHotkeys = loadHotkeySettings();

const initialState = {
  finalTranscript: "",
  interimTranscript: "",
  copiedToClipboard: false,
  isListening: false,
  microphoneError: false,
  currentRecognitionLanguage: "ru-RU",
  autocorrect: true,
  voiceUndoEnabled: true,
  voiceUndoCommand: loadVoiceUndoCommand(),
  voiceParagraphCommand: loadVoiceParagraphCommand(),
  voiceIndentCommand: loadVoiceIndentCommand(),
  voiceCapitalizeCommand: loadVoiceCapitalizeCommand(),
  capitalizeNext: false,
  highlightSegmentsEnabled: false,
  highlightContrastEnabled: false,
  caretVisible: true,
  hotkeys: persistedHotkeys,
  transcriptSegments: [],
  transcriptUndoStack: [],
  editorialEditPreview: null,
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

const transcriptReducer = (state = initialState, action) => {
  switch (action.type) {
    case "UPDATE_FINAL_TRANSCRIPT": {
      const text = action.payload;

      return {
        ...state,
        finalTranscript: text,
        transcriptSegments: updateTranscriptSegmentsForEdit(
          state.transcriptSegments,
          state.finalTranscript,
          text,
          "manual"
        ),
        transcriptUndoStack: [],
        capitalizeNext: false,
        editorialEditPreview: null,
      };
    }
    case "APPEND_FINAL_TRANSCRIPT": {
      const previousTranscript = state.finalTranscript;
      const segment = state.capitalizeNext
        ? capitalizeFirstLetter(action.payload)
        : action.payload;
      const transcriptBeforeFormatting =
        segment === "\n" || segment === "\t"
          ? previousTranscript.replace(/[ \t]+$/u, "")
          : previousTranscript;
      const formattedSegment = state.autocorrect
        ? Autocorrect(segment)
        : segment;
      const nextTranscript = transcriptBeforeFormatting + formattedSegment;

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
        transcriptSegments: updateTranscriptSegmentsForEdit(
          state.transcriptSegments,
          previousTranscript,
          nextTranscript,
          "dictation"
        ),
      };
    }
    case "APPLY_EDITORIAL_TEXT_EDIT":
      return {
        ...state,
        finalTranscript: action.payload.text,
        transcriptSegments: action.payload.segments,
        editorialEditPreview: null,
        transcriptUndoStack: [
          ...state.transcriptUndoStack,
          {
            finalTranscript: state.finalTranscript,
            transcriptSegments: state.transcriptSegments,
          },
        ].slice(-50),
      };
    case "SET_EDITORIAL_EDIT_PREVIEW":
      if (!state.editorialEditPreview && !action.payload) {
        return state;
      }

      return { ...state, editorialEditPreview: action.payload };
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
        editorialEditPreview: null,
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
        voiceUndoCommand: isSingleStandardCommand(
          state.voiceUndoCommand,
          standardUndoCommands
        )
          ? null
          : state.voiceUndoCommand,
        voiceParagraphCommand: isSingleStandardCommand(
          state.voiceParagraphCommand,
          standardParagraphCommands
        )
          ? null
          : state.voiceParagraphCommand,
        voiceIndentCommand: isSingleStandardCommand(
          state.voiceIndentCommand,
          standardIndentCommands
        )
          ? null
          : state.voiceIndentCommand,
        voiceCapitalizeCommand: isSingleStandardCommand(
          state.voiceCapitalizeCommand,
          standardCapitalizeCommands
        )
          ? null
          : state.voiceCapitalizeCommand,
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
    case "SET_VOICE_PARAGRAPH_COMMAND":
      return { ...state, voiceParagraphCommand: action.payload };
    case "SET_VOICE_INDENT_COMMAND":
      return { ...state, voiceIndentCommand: action.payload };
    case "SET_VOICE_CAPITALIZE_COMMAND":
      return { ...state, voiceCapitalizeCommand: action.payload };
    case "SET_CAPITALIZE_NEXT":
      return { ...state, capitalizeNext: action.payload };
    case "SET_HIGHLIGHT_SEGMENTS_ENABLED":
      return { ...state, highlightSegmentsEnabled: action.payload };
    case "SET_HIGHLIGHT_CONTRAST_ENABLED":
      return { ...state, highlightContrastEnabled: action.payload };
    case "SET_CARET_VISIBILITY":
      return { ...state, caretVisible: action.payload };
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
        transcriptSegments: updateTranscriptSegmentsForEdit(
          state.transcriptSegments,
          state.finalTranscript,
          text,
          "dictation"
        ),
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
        editorialEditPreview: null,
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
