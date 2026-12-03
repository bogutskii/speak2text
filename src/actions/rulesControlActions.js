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

export const applyAutocorrect = () => ({
  type: 'USE_AUTOCORRECT'
})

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