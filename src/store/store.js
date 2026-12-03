import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import transcriptReducer, {
  HOTKEY_SETTINGS_STORAGE_KEY,
  VOICE_UNDO_COMMAND_STORAGE_KEY,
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
let lastSerializedFavoriteLanguages = "";
store.subscribe(() => {
  const {
    hotkeysEnabled,
    hotkeys,
    voiceUndoCommand,
    favoriteRecognitionLanguages,
  } = store.getState().transcript;
  const serializedHotkeySettings = JSON.stringify({ hotkeysEnabled, hotkeys });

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
