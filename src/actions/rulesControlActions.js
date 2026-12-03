import { getLocalizedEntry } from "../constants/recognitionLanguages";

export const toggleRule = (language, ruleName, params=null) => {
    return {
      type: 'TOGGLE_RULE',
      payload: {
        language,
        ruleName,
        params
      }
    };
  };

export const setAutocorrect = (value) => ({
  type: 'SET_AUTOCORRECT',
  payload: value
})

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const applyAutocorrect = () => (dispatch, getState) => {
  const { transcript, rulesControl } = getState();
  let text = transcript.finalTranscript;

  (getLocalizedEntry(rulesControl, transcript.currentRecognitionLanguage) || []).forEach((rule) => {
    if (!rule.active) {
      return;
    }

    const regex = new RegExp(
      `(^|\\s)${escapeRegExp(rule.name)}(?=\\s|[.,!?;:]|$)`,
      "gi"
    );
    text = text.replace(regex, (match, prefix) => `${prefix}${rule.symbol}`);
  });

  dispatch({
    type: 'UPDATE_FINAL_TRANSCRIPT',
    payload: text
  });
}

export const addNewRule = (rule,language) => ({
  type: 'ADD_RULES',
  payload: {
    rule, language
  }
})

export const setAllRules = (language, active) => ({
  type: 'SET_ALL_RULES',
  payload: {
    language,
    active
  }
})