import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import transcriptReducer, {
  HOTKEY_SETTINGS_STORAGE_KEY,
  VOICE_UNDO_COMMAND_STORAGE_KEY,
  VOICE_PARAGRAPH_COMMAND_STORAGE_KEY,
  VOICE_INDENT_COMMAND_STORAGE_KEY,
  VOICE_CAPITALIZE_COMMAND_STORAGE_KEY,
  FAVORITE_RECOGNITION_LANGUAGES_STORAGE_KEY,
} from '../reducers/transcriptReducer';
import rulesReducer from '../reducers/rulesReducer';

const rootReducer = combineReducers({
  transcript: transcriptReducer,
  rulesControl: rulesReducer
});

const store = createStore(
  rootReducer,
  applyMiddleware(thunk) 
);

let lastSerializedHotkeySettings = "";
let lastVoiceUndoCommand;
let lastVoiceParagraphCommand;
let lastVoiceIndentCommand;
let lastVoiceCapitalizeCommand;
let lastSerializedFavoriteLanguages = "";
store.subscribe(() => {
  const {
    hotkeys,
    voiceUndoCommand,
    voiceParagraphCommand,
    voiceIndentCommand,
    voiceCapitalizeCommand,
    favoriteRecognitionLanguages,
  } = store.getState().transcript;
  const serializedHotkeySettings = JSON.stringify({ hotkeys });

  try {
    if (serializedHotkeySettings !== lastSerializedHotkeySettings) {
      lastSerializedHotkeySettings = serializedHotkeySettings;
      window.localStorage.setItem(
        HOTKEY_SETTINGS_STORAGE_KEY,
        serializedHotkeySettings
      );
    }

    if (voiceUndoCommand !== lastVoiceUndoCommand) {
      lastVoiceUndoCommand = voiceUndoCommand;

      if (voiceUndoCommand) {
        window.localStorage.setItem(
          VOICE_UNDO_COMMAND_STORAGE_KEY,
          voiceUndoCommand
        );
      } else {
        window.localStorage.removeItem(VOICE_UNDO_COMMAND_STORAGE_KEY);
      }
    }

    if (voiceParagraphCommand !== lastVoiceParagraphCommand) {
      lastVoiceParagraphCommand = voiceParagraphCommand;

      if (voiceParagraphCommand) {
        window.localStorage.setItem(
          VOICE_PARAGRAPH_COMMAND_STORAGE_KEY,
          voiceParagraphCommand
        );
      } else {
        window.localStorage.removeItem(VOICE_PARAGRAPH_COMMAND_STORAGE_KEY);
      }
    }

    if (voiceIndentCommand !== lastVoiceIndentCommand) {
      lastVoiceIndentCommand = voiceIndentCommand;

      if (voiceIndentCommand) {
        window.localStorage.setItem(
          VOICE_INDENT_COMMAND_STORAGE_KEY,
          voiceIndentCommand
        );
      } else {
        window.localStorage.removeItem(VOICE_INDENT_COMMAND_STORAGE_KEY);
      }
    }

    if (voiceCapitalizeCommand !== lastVoiceCapitalizeCommand) {
      lastVoiceCapitalizeCommand = voiceCapitalizeCommand;

      if (voiceCapitalizeCommand) {
        window.localStorage.setItem(
          VOICE_CAPITALIZE_COMMAND_STORAGE_KEY,
          voiceCapitalizeCommand
        );
      } else {
        window.localStorage.removeItem(VOICE_CAPITALIZE_COMMAND_STORAGE_KEY);
      }
    }

    const serializedFavoriteLanguages = JSON.stringify(
      favoriteRecognitionLanguages
    );

    if (serializedFavoriteLanguages !== lastSerializedFavoriteLanguages) {
      lastSerializedFavoriteLanguages = serializedFavoriteLanguages;
      window.localStorage.setItem(
        FAVORITE_RECOGNITION_LANGUAGES_STORAGE_KEY,
        serializedFavoriteLanguages
      );
    }
  } catch (error) {
    console.warn("Unable to save settings", error);
  }
});

export default store;
