import React, { useState } from "react";
import { connect } from "react-redux";
import {
  toggleRule,
  setAutocorrect,
  applyAutocorrect,
  setAllRules,
} from "../../actions/rulesControlActions";
import Modal from "../Modal";
import {
  appendFinalTranscript,
  setHighlightSegmentsEnabled,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
} from "../../actions/transcriptActions";
import NewRuleForm from "./NewRuleForm";
import HotkeysSettings from "./HotkeysSettings";
import {
  undoCommandsByLanguage,
  capitalizeCommandsByLanguage,
} from "../../constants/voiceCommands";
import {
  getLocalizedEntry,
  getLocalizedKey,
} from "../../constants/recognitionLanguages";

const ToggleSwitch = ({ checked, onClick, children, className = "" }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    className={`toggle-switch ${checked ? "is-on" : ""} ${className}`}
    onClick={onClick}
  >
    <span className="toggle-switch-track" aria-hidden="true">
      <span className="toggle-switch-thumb" />
    </span>
    {children}
  </button>
);
const RulesComponent = ({
  rules,
  currentRecognitionLanguage,
  toggleRule,
  interfaceLanguage,
  autocorrect,
  setAutocorrect,
  appendFinalTranscript,
  applyAutocorrect,
  setAllRules,
  voiceUndoEnabled,
  voiceUndoCommand,
  highlightSegmentsEnabled,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
  setHighlightSegmentsEnabled,
}) => {
  const [activeModal, setActiveModal] = useState(null);
  const [voiceHelpOpen, setVoiceHelpOpen] = useState(false);
  const rulesLanguageKey = getLocalizedKey(rules, currentRecognitionLanguage);
  const currentRules = rules[rulesLanguageKey] || [];
  const localizedUndoCommands =
    getLocalizedEntry(undoCommandsByLanguage, currentRecognitionLanguage) || [];
  const localizedCapitalizeCommands =
    getLocalizedEntry(capitalizeCommandsByLanguage, currentRecognitionLanguage) ||
    [];
  const undoExamples = localizedUndoCommands.slice(0, 3);
  const capitalizeExamples = localizedCapitalizeCommands.slice(0, 2);
  const defaultUndoCommand = localizedUndoCommands[0] || "undo";

  const handleToggle = (language, ruleName, params) => {
    toggleRule(language, ruleName, params);
  };

  const openModal = (modalName) => {
    setActiveModal(modalName);
  };

  const closeModal = () => {
    setActiveModal(null);
  };

  const selectAllRules = () => {
    setAllRules(rulesLanguageKey, true);
  };

  const deselectAllRules = () => {
    setAllRules(rulesLanguageKey, false);
  };

  const handleToggleAutocorrect = () => {
    setAutocorrect(!autocorrect);
  };
  const addSymbol = (symbol) => {
    appendFinalTranscript(symbol);
  };

  return (
    <div className="options-main">
      <div className="feature-settings">
        <div className="feature-card voice-undo-card">
          <div className="feature-card-top">
            <ToggleSwitch
              checked={voiceUndoEnabled}
              onClick={() => setVoiceUndoEnabled(!voiceUndoEnabled)}
              className="feature-toggle"
            >
              <span className="feature-card-title">
                {interfaceLanguage.option_voice_commands}
              </span>
            </ToggleSwitch>
            <button
              type="button"
              className="voice-undo-help"
              aria-label={interfaceLanguage.voice_undo_help_title}
              aria-expanded={voiceHelpOpen}
              aria-controls="voice-undo-help"
              onClick={() => setVoiceHelpOpen((isOpen) => !isOpen)}
            >
              ?
            </button>
          </div>
          <input
            type="text"
            value={voiceUndoCommand ?? defaultUndoCommand}
            disabled={!voiceUndoEnabled}
            onChange={(event) => setVoiceUndoCommand(event.target.value)}
            placeholder={interfaceLanguage.voice_undo_command_placeholder}
            className="voice-undo-command-input"
          />
        </div>
        <div className="feature-card">
          <div className="feature-card-top">
            <ToggleSwitch
              checked={highlightSegmentsEnabled}
              onClick={() =>
                setHighlightSegmentsEnabled(!highlightSegmentsEnabled)
              }
              className="feature-toggle"
            >
              <span className="feature-card-title">
                {interfaceLanguage.option_highlight_chunks}
              </span>
            </ToggleSwitch>
          </div>
          <p className="feature-card-note">
            {interfaceLanguage.highlight_chunks_help}
          </p>
        </div>
        <div className="feature-card hotkeys-feature-card">
          <div className="feature-card-top">
            <span className="hotkeys-keycap" aria-hidden="true">
              Ctrl
            </span>
            <span className="feature-card-title">
              {interfaceLanguage.hotkeys_button}
            </span>
          </div>
          <p className="feature-card-note">
            {interfaceLanguage.hotkeys_help}
          </p>
          <HotkeysSettings />
        </div>
        {voiceHelpOpen && (
          <div className="voice-undo-inline-help" id="voice-undo-help">
            <strong>{interfaceLanguage.voice_undo_help_title}</strong>
            <span>{interfaceLanguage.voice_undo_help_language}</span>
            <span>
              {interfaceLanguage.voice_undo_help_undo}:{" "}
              {undoExamples.map((command) => `«${command}»`).join(", ")}
            </span>
            <span>
              {interfaceLanguage.voice_undo_help_capitalize}:{" "}
              {capitalizeExamples
                .map((command) => `«${command}»`)
                .join(", ")}
            </span>
            <span>{interfaceLanguage.voice_undo_help_custom}</span>
            <span>{interfaceLanguage.voice_undo_help_universal}</span>
            <span>{interfaceLanguage.voice_undo_help_note}</span>
          </div>
        )}
      </div>
      <div
        className={`auto-replace-section ${
          autocorrect ? "is-enabled" : "is-disabled"
        }`}
      >
        <div className="auto-replace-header">
          <ToggleSwitch
            checked={autocorrect}
            onClick={handleToggleAutocorrect}
            className="auto-replace-toggle"
          >
            <span className="auto-replace-toggle-text">
              <span className="auto-replace-title">
                {interfaceLanguage.option_auto_replace}
              </span>
              <span className="auto-replace-state">
                {autocorrect
                  ? interfaceLanguage.auto_replace_on
                  : interfaceLanguage.auto_replace_off}
              </span>
            </span>
          </ToggleSwitch>

          <button
            type="button"
            className="apply-auto-replace-button"
            onClick={applyAutocorrect}
            disabled={!autocorrect}
            title={interfaceLanguage.apply_auto_replace_now}
            aria-label={interfaceLanguage.apply_auto_replace_now}
          >
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path d="M13.85 22.25h-3.7c-.74 0-1.36-.54-1.45-1.27l-.27-1.89c-.27-.14-.53-.29-.79-.46l-1.8.72c-.7.26-1.47-.03-1.81-.65L2.2 15.53c-.35-.66-.2-1.44.36-1.88l1.53-1.19c-.01-.15-.02-.3-.02-.46 0-.15.01-.31.02-.46l-1.52-1.19c-.59-.45-.74-1.26-.37-1.88l1.85-3.19c.34-.62 1.11-.9 1.79-.63l1.81.73c.26-.17.52-.32.78-.46l.27-1.91c.09-.7.71-1.25 1.44-1.25h3.7c.74 0 1.36.54 1.45 1.27l.27 1.89c.27.14.53.29.79.46l1.8-.72c.71-.26 1.48.03 1.82.65l1.84 3.18c.36.66.2 1.44-.36 1.88l-1.52 1.19c.01.15.02.3.02.46s-.01.31-.02.46l1.52 1.19c.56.45.72 1.23.37 1.86l-1.86 3.22c-.34.62-1.11.9-1.8.63l-1.8-.72c-.26.17-.52.32-.78.46l-.27 1.91c-.1.68-.72 1.22-1.46 1.22zm-3.23-2h2.76l.37-2.55.53-.22c.44-.18.88-.44 1.34-.78l.45-.34 2.38.96 1.38-2.4-2.03-1.58.07-.56c.03-.26.06-.51.06-.78s-.03-.53-.06-.78l-.07-.56 2.03-1.58-1.39-2.4-2.39.96-.45-.35c-.42-.32-.87-.58-1.33-.77l-.52-.22-.37-2.55h-2.76l-.37 2.55-.53.21c-.44.19-.88.44-1.34.79l-.45.33-2.38-.95-1.39 2.39 2.03 1.58-.07.56a7 7 0 0 0-.06.79c0 .26.02.53.06.78l.07.56-2.03 1.58 1.38 2.4 2.39-.96.45.35c.43.33.86.58 1.33.77l.53.22.38 2.55z"></path>
              <circle cx="12" cy="12" r="3.5"></circle>
            </svg>
          </button>
        </div>
        <div className="auto-replace-help">
          {interfaceLanguage.auto_replace_help}
        </div>
        <div className="auto-replace-controls">
          <span className="auto-replace-controls-label">
            {interfaceLanguage.auto_replace_rules_label}
          </span>
          <div className="auto-replace-control-buttons">
            <button
              type="button"
              className="auto-replace-control-button"
              onClick={selectAllRules}
            >
              {interfaceLanguage.button_select_all}
            </button>
            <button
              type="button"
              className="auto-replace-control-button"
              onClick={deselectAllRules}
            >
              {interfaceLanguage.button_unselect_all}
            </button>
            <button
              type="button"
              className="auto-replace-control-button add-rule-button"
              onClick={() => openModal("newRule")}
              title={interfaceLanguage.add_rule}
              aria-label={interfaceLanguage.add_rule}
            >
              +
            </button>
          </div>
        </div>
        <div className="options-list rules-section">
          {currentRules.map((rule) => (
            <div key={rule.name} className="option-item rule-option">
              <label className="option-label">
                <input
                  name={rule.name+'unqKey'}
                  type="checkbox"
                  checked={rule.active}
                  disabled={!autocorrect}
                  onChange={() =>
                    handleToggle(rulesLanguageKey, rule.name)
                  }
                  className="option-checkbox"
                />
              </label>
              <div className="option-content">
                <span
                  className="option-name glow-button todo"
                  onClick={() => addSymbol(rule.symbol)}
                >
                  {rule.name}
                </span>
                <span className="option-symbol">{rule.symbol}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Modal
        isOpen={activeModal === "newRule"}
        onClose={closeModal}
        children={<NewRuleForm onClose={closeModal} />}
      />
    </div>
  );
};

const mapStateToProps = (state) => ({
  rules: state.rulesControl,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  interfaceLanguage: state.transcript.interfaceLanguage,
  autocorrect: state.transcript.autocorrect,
  voiceUndoEnabled: state.transcript.voiceUndoEnabled,
  voiceUndoCommand: state.transcript.voiceUndoCommand,
  highlightSegmentsEnabled: state.transcript.highlightSegmentsEnabled,
});

const mapDispatchToProps = {
  toggleRule,
  appendFinalTranscript,
  setAutocorrect,
  applyAutocorrect,
  setAllRules,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
  setHighlightSegmentsEnabled,
};

export default connect(mapStateToProps, mapDispatchToProps)(RulesComponent);
