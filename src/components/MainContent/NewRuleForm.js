import React, { useState } from "react";
import { connect } from "react-redux";
import { addNewRule } from "../../actions/rulesControlActions";
import { getLocalizedKey } from "../../constants/recognitionLanguages";
function NewRuleForm({ addNewRule, onClose, currentRecognitionLanguage, rules, interfaceLanguage }) {
  const [ruleDescription, setRuleDescription] = useState("");
  const [replacement, setReplacement] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const name = ruleDescription.trim();
    const symbol = replacement.trim();

    if (!name || !symbol) {
      return;
    }

    addNewRule(
      { name, active: false, symbol },
      getLocalizedKey(rules, currentRecognitionLanguage)
    );
    onClose(null);
  };

  return (
    <div className="new-rule-form">
      <form name='newRuleFormId' onSubmit={handleSubmit} className="contact-form p-20">
        <div className="input-container mb-0">
          <input
            type="text"
            name="rule_description"
            className="form-input"
            value={ruleDescription}
            onChange={(e) => setRuleDescription(e.target.value)}
            required
          />
          <label className="form-label">{interfaceLanguage.new_rule_description}</label>
        </div>
        <div className="input-container mb-0">
          <input
            type="text"
            name="replacement"
            className="form-input"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            required
          />
          <label className="form-label">{interfaceLanguage.new_rule_replacement}</label>
        </div>
        <div className="action-buttons mb-0">
          <input
            type="submit"
            value={interfaceLanguage.save_button}
            className="glow-button regular mr-10"
          />
          <button
            type="button"
            className="glow-button regular"
            onClick={() => onClose(null)}
          >
            {interfaceLanguage.cancel_button}
          </button>
        </div>
      </form>
    </div>
  );
}
const mapStateToProps = (state) => ({
  interfaceLanguage: state.transcript.interfaceLanguage,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  rules: state.rulesControl,
});

const mapDispatchToProps = {
  addNewRule,
};

export default connect(mapStateToProps, mapDispatchToProps)(NewRuleForm);
