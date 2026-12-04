export const updateFinalTranscript = (finalTranscript) => ({
  type: "UPDATE_FINAL_TRANSCRIPT",
  payload: finalTranscript,
});

export const updateInterimTranscript = (interimTranscript) => ({
  type: "UPDATE_INTERIM_TRANSCRIPT",
  payload: interimTranscript,
});

export const appendFinalTranscript = (segment) => ({
  type: "APPEND_FINAL_TRANSCRIPT",
  payload: segment,
});

export const undoLastTranscriptSegment = () => ({
  type: "UNDO_LAST_TRANSCRIPT_SEGMENT",
});

export const applyEditorialTextEdit = (text, segments) => ({
  type: "APPLY_EDITORIAL_TEXT_EDIT",
  payload: { text, segments },
});

export const setEditorialEditPreview = (range) => ({
  type: "SET_EDITORIAL_EDIT_PREVIEW",
  payload: range,
});

export const setError = (error) => ({
  type: "SET_ERROR",
  payload: error,
});

export const setMicrophoneError = (error) => ({
  type: "SET_MICROPHONE_ERROR",
  payload: error,
});

export const setInterfaceLanguage = (language) => ({
  type: "SET_INTERFACE_LANGUAGE",
  payload: language,
});

export const setRecognitionLanguage = (language) => ({
  type: "SET_RECOGNITION_LANGUAGE",
  payload: language,
});

export const toggleRecognitionLanguageFavorite = (language) => ({
  type: "TOGGLE_RECOGNITION_LANGUAGE_FAVORITE",
  payload: language,
});

export const toggleListening = () => ({
  type: "TOGGLE_LISTENING",
});

export const resetTranscript = () => ({
  type: "RESET_TRANSCRIPT",
});
export const setCopiedToClipboard = (value) => ({
  type: "SET_COPIED_TO_CLIPBOARD",
  payload: value,
});

export const setAutocorrect = (value) => ({
  type: "SET_AUTOCORRECT",
  payload: value,
});

export const setVoiceUndoEnabled = (value) => ({
  type: "SET_VOICE_UNDO_ENABLED",
  payload: value,
});

export const setVoiceUndoCommand = (value) => ({
  type: "SET_VOICE_UNDO_COMMAND",
  payload: value,
});

export const setVoiceParagraphCommand = (value) => ({
  type: "SET_VOICE_PARAGRAPH_COMMAND",
  payload: value,
});

export const setVoiceIndentCommand = (value) => ({
  type: "SET_VOICE_INDENT_COMMAND",
  payload: value,
});

export const setVoiceCapitalizeCommand = (value) => ({
  type: "SET_VOICE_CAPITALIZE_COMMAND",
  payload: value,
});

export const setCapitalizeNext = (value) => ({
  type: "SET_CAPITALIZE_NEXT",
  payload: value,
});

export const setHighlightSegmentsEnabled = (value) => ({
  type: "SET_HIGHLIGHT_SEGMENTS_ENABLED",
  payload: value,
});

export const setHighlightContrastEnabled = (value) => ({
  type: "SET_HIGHLIGHT_CONTRAST_ENABLED",
  payload: value,
});

export const setCaretVisibility = (value) => ({
  type: "SET_CARET_VISIBILITY",
  payload: value,
});

export const updateHotkey = (actionName, updates) => ({
  type: "UPDATE_HOTKEY",
  payload: {
    actionName,
    updates,
  },
});

export const copyTranscriptToClipboard = () => (dispatch, getState) => {
  const text = getState().transcript.finalTranscript.trim();

  navigator.clipboard
    .writeText(text)
    .then(() => {
      dispatch(setCopiedToClipboard(true));
      setTimeout(() => dispatch(setCopiedToClipboard(false)), 1000);
    })
    .catch((err) => {
      console.error("Ошибка при копировании текста: ", err);
    });
};

export const loadLanguageFile = (language) => {
  return (dispatch, getState) => {
    import(`../lang/translations_${language}.json`)
      .then((translationsModule) => {
        if (getState().transcript.currentInterfaceLanguage !== language) {
          return;
        }

        dispatch({
          type: "SET_INTERFACE_LANGUAGE",
          payload: translationsModule.default || translationsModule,
        });
      })
      .catch((error) => {
        console.error("Error loading language file", error);
      });
  };
};
export const setCurrentInterface = (language) => ({
  type: "SET_CURRENT_INTERFACE_LANGUAGE",
  payload: language,
});
