import React, { useState } from "react";
import { connect } from "react-redux";
import {
  toggleRule,
  setAutocorrect,
  setAllRules,
} from "../../actions/rulesControlActions";
import Modal from "../Modal";
import {
  appendFinalTranscript,
  setHighlightContrastEnabled,
  setHighlightSegmentsEnabled,
  setCaretVisibility,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
  setVoiceParagraphCommand,
  setVoiceIndentCommand,
  setVoiceCapitalizeCommand,
} from "../../actions/transcriptActions";
import NewRuleForm from "./NewRuleForm";
import HotkeysSettings from "./HotkeysSettings";
import EditingPanel from "./EditingPanel";
import InfoTooltip from "./InfoTooltip";
import {
  undoCommandsByLanguage,
  capitalizeCommandsByLanguage,
  paragraphCommandsByLanguage,
  indentCommandsByLanguage,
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

const HighlightChunksLegend = ({ interfaceLanguage }) => {
  const groups = [
    {
      mode: interfaceLanguage.highlight_legend_standard,
      prefix: "standard",
    },
    {
      mode: interfaceLanguage.highlight_legend_contrast,
      prefix: "contrast",
    },
  ];

  return (
    <span className="highlight-legend">
      {groups.map((group) => (
        <span className="highlight-legend-group" key={group.prefix}>
          <span className="highlight-legend-mode">{group.mode}</span>
          <span className="highlight-legend-row">
            <span className="highlight-legend-swatches" aria-hidden="true">
              <span className={`highlight-legend-swatch ${group.prefix}-dictation-even`} />
              <span className={`highlight-legend-swatch ${group.prefix}-dictation-odd`} />
            </span>
            <span>{interfaceLanguage.highlight_legend_dictation}</span>
          </span>
          <span className="highlight-legend-row">
            <span className="highlight-legend-swatches" aria-hidden="true">
              <span className={`highlight-legend-swatch ${group.prefix}-latest`} />
            </span>
            <span>{interfaceLanguage.highlight_legend_latest}</span>
          </span>
          <span className="highlight-legend-row">
            <span className="highlight-legend-swatches" aria-hidden="true">
              <span className={`highlight-legend-swatch ${group.prefix}-manual`} />
            </span>
            <span>{interfaceLanguage.highlight_legend_manual}</span>
          </span>
        </span>
      ))}
    </span>
  );
};

const RulesComponent = ({
  rules,
  currentRecognitionLanguage,
  toggleRule,
  interfaceLanguage,
  autocorrect,
  setAutocorrect,
  appendFinalTranscript,
  setAllRules,
  voiceUndoEnabled,
  voiceUndoCommand,
  voiceParagraphCommand,
  voiceIndentCommand,
  voiceCapitalizeCommand,
  highlightContrastEnabled,
  highlightSegmentsEnabled,
  caretVisible,
  setCaretVisibility,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
  setVoiceParagraphCommand,
  setVoiceIndentCommand,
  setVoiceCapitalizeCommand,
  setHighlightContrastEnabled,
  setHighlightSegmentsEnabled,
}) => {
  const [activeModal, setActiveModal] = useState(null);
  const [gearNoticeId, setGearNoticeId] = useState(0);
  const [voiceCommandsOpen, setVoiceCommandsOpen] = useState(false);
  const [hotkeysOpen, setHotkeysOpen] = useState(false);
  const rulesLanguageKey = getLocalizedKey(rules, currentRecognitionLanguage);
  const currentRules = rules[rulesLanguageKey] || [];
  const localizedUndoCommands =
    getLocalizedEntry(undoCommandsByLanguage, currentRecognitionLanguage) || [];
  const localizedCapitalizeCommands =
    getLocalizedEntry(capitalizeCommandsByLanguage, currentRecognitionLanguage) ||
    [];
  const localizedParagraphCommands =
    getLocalizedEntry(paragraphCommandsByLanguage, currentRecognitionLanguage) || [];
  const localizedIndentCommands =
    getLocalizedEntry(indentCommandsByLanguage, currentRecognitionLanguage) || [];
  const defaultUndoCommand = localizedUndoCommands[0] || "undo";
  const defaultParagraphCommand = localizedParagraphCommands[0] || "paragraph";
  const defaultIndentCommand = localizedIndentCommands[0] || "indent";
  const defaultCapitalizeCommand = localizedCapitalizeCommands[0] || "capital";
  const highlightLegendAriaLabel = [
    interfaceLanguage.highlight_chunks_help,
    interfaceLanguage.highlight_legend_standard,
    interfaceLanguage.highlight_legend_contrast,
    interfaceLanguage.highlight_legend_dictation,
    interfaceLanguage.highlight_legend_latest,
    interfaceLanguage.highlight_legend_manual,
  ].filter(Boolean).join(" ");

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
        <div className="feature-card voice-undo-card voice-commands-card">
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
            <div className="feature-card-actions">
              <InfoTooltip
                items={[
                  interfaceLanguage.voice_undo_help_language,
                  interfaceLanguage.voice_undo_help_custom,
                  interfaceLanguage.voice_commands_formatting_help,
                  interfaceLanguage.voice_undo_help_universal,
                  interfaceLanguage.voice_undo_help_note,
                ]}
              />
              <button
                type="button"
                className="accordion-chevron-button"
                aria-label={interfaceLanguage.option_voice_commands}
                aria-expanded={voiceCommandsOpen}
                aria-controls="voice-commands-details"
                onClick={() => setVoiceCommandsOpen((isOpen) => !isOpen)}
              >
                <span
                  className={`editing-chevron ${voiceCommandsOpen ? "is-open" : ""}`}
                  aria-hidden="true"
                >
                  ⌄
                </span>
              </button>
            </div>
          </div>
          {voiceCommandsOpen && (
            <div className="voice-commands-details" id="voice-commands-details">
              <div className="voice-command-row voice-command-row-custom">
                <label htmlFor="voice-undo-command-input">
                  {interfaceLanguage.voice_command_undo_label}
                </label>
                <input
                  id="voice-undo-command-input"
                  type="text"
                  value={voiceUndoCommand ?? defaultUndoCommand}
                  disabled={!voiceUndoEnabled}
                  onChange={(event) => setVoiceUndoCommand(event.target.value)}
                  placeholder={interfaceLanguage.voice_undo_command_placeholder}
                  className="voice-undo-command-input"
                />
              </div>
              <div className="voice-command-row voice-command-row-custom">
                <label htmlFor="voice-paragraph-command-input">
                  {interfaceLanguage.voice_command_paragraph_label}
                </label>
                <input
                  id="voice-paragraph-command-input"
                  type="text"
                  value={voiceParagraphCommand ?? defaultParagraphCommand}
                  disabled={!voiceUndoEnabled}
                  onChange={(event) => setVoiceParagraphCommand(event.target.value)}
                  placeholder={interfaceLanguage.voice_paragraph_command_placeholder}
                  className="voice-undo-command-input"
                />
              </div>
              <div className="voice-command-row voice-command-row-custom">
                <label htmlFor="voice-indent-command-input">
                  {interfaceLanguage.voice_command_indent_label}
                </label>
                <input
                  id="voice-indent-command-input"
                  type="text"
                  value={voiceIndentCommand ?? defaultIndentCommand}
                  disabled={!voiceUndoEnabled}
                  onChange={(event) => setVoiceIndentCommand(event.target.value)}
                  placeholder={interfaceLanguage.voice_indent_command_placeholder}
                  className="voice-undo-command-input"
                />
              </div>
              <div className="voice-command-row voice-command-row-custom">
                <label htmlFor="voice-capitalize-command-input">
                  {interfaceLanguage.voice_command_capitalize_label}
                </label>
                <input
                  id="voice-capitalize-command-input"
                  type="text"
                  value={voiceCapitalizeCommand ?? defaultCapitalizeCommand}
                  disabled={!voiceUndoEnabled}
                  onChange={(event) => setVoiceCapitalizeCommand(event.target.value)}
                  placeholder={interfaceLanguage.voice_capitalize_command_placeholder}
                  className="voice-undo-command-input"
                />
              </div>
            </div>
          )}
        </div>
        <div className="feature-card highlight-chunks-card">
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
            <label className="highlight-contrast-option">
              <input
                type="checkbox"
                className="option-checkbox"
                checked={highlightContrastEnabled}
                disabled={!highlightSegmentsEnabled}
                onChange={(event) =>
                  setHighlightContrastEnabled(event.target.checked)
                }
              />
              <span>{interfaceLanguage.highlight_contrast}</span>
            </label>
            <div className="feature-card-actions">
              <InfoTooltip
                items={[interfaceLanguage.highlight_chunks_help]}
                ariaLabel={highlightLegendAriaLabel}
              >
                <HighlightChunksLegend interfaceLanguage={interfaceLanguage} />
              </InfoTooltip>
            </div>
          </div>
        </div>
        <div className="feature-card caret-card">
          <div className="feature-card-top">
            <ToggleSwitch
              checked={caretVisible}
              onClick={() => setCaretVisibility(!caretVisible)}
              className="feature-toggle caret-toggle"
            >
              <span className="feature-card-title">
                {interfaceLanguage.option_show_caret}
              </span>
            </ToggleSwitch>
            <div className="feature-card-actions">
              <InfoTooltip items={[interfaceLanguage.show_caret_help]}>
                <span className="caret-demo caret-demo-tooltip" aria-hidden="true">
                  <span className="caret-demo-caret" />
                </span>
              </InfoTooltip>
            </div>
          </div>
        </div>
        <div className="feature-card hotkeys-feature-card hotkeys-accordion-card">
          <div className="hotkeys-accordion-header-row">
            <button
              type="button"
              className="hotkeys-accordion-header"
              aria-expanded={hotkeysOpen}
              aria-controls="hotkeys-details"
              onClick={() => setHotkeysOpen((isOpen) => !isOpen)}
            >
              <span className="hotkeys-title-group">
                <span className="feature-card-title">
                  {interfaceLanguage.hotkeys_button}
                </span>
              </span>
            </button>
            <InfoTooltip
              items={[
                interfaceLanguage.hotkeys_help,
                interfaceLanguage.hotkeys_note,
              ]}
            />
            <button
              type="button"
              className="accordion-chevron-button"
              aria-label={interfaceLanguage.hotkeys_button}
              aria-expanded={hotkeysOpen}
              aria-controls="hotkeys-details"
              onClick={() => setHotkeysOpen((isOpen) => !isOpen)}
            >
              <span
                className={`editing-chevron ${hotkeysOpen ? "is-open" : ""}`}
                aria-hidden="true"
              >
                ⌄
              </span>
            </button>
          </div>
          {hotkeysOpen && (
            <div className="hotkeys-accordion-content" id="hotkeys-details">
              <HotkeysSettings />
            </div>
          )}
        </div>
        <EditingPanel />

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

          <div className="auto-replace-actions">
            <InfoTooltip items={[interfaceLanguage.auto_replace_help]} />
            <div className="auto-replace-gear-wrapper">
              <button
                type="button"
                className="auto-replace-gear-button"
                onClick={() => setGearNoticeId((noticeId) => noticeId + 1)}
                title={interfaceLanguage.auto_replace_gear_notice}
                aria-label={interfaceLanguage.auto_replace_gear_notice}
              >
                <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M13.85 22.25h-3.7c-.74 0-1.36-.54-1.45-1.27l-.27-1.89c-.27-.14-.53-.29-.79-.46l-1.8.72c-.7.26-1.47-.03-1.81-.65L2.2 15.53c-.35-.66-.2-1.44.36-1.88l1.53-1.19c-.01-.15-.02-.3-.02-.46 0-.15.01-.31.02-.46l-1.52-1.19c-.59-.45-.74-1.26-.37-1.88l1.85-3.19c.34-.62 1.11-.9 1.79-.63l1.81.73c.26-.17.52-.32.78-.46l.27-1.91c.09-.7.71-1.25 1.44-1.25h3.7c.74 0 1.36.54 1.45 1.27l.27 1.89c.27.14.53.29.79.46l1.8-.72c.71-.26 1.48.03 1.82.65l1.84 3.18c.36.66.2 1.44-.36 1.88l-1.52 1.19c.01.15.02.3.02.46s-.01.31-.02.46l1.52 1.19c.56.45.72 1.23.37 1.86l-1.86 3.22c-.34.62-1.11.9-1.8.63l-1.8-.72c-.26.17-.52.32-.78.46l-.27 1.91c-.1.68-.72 1.22-1.46 1.22zm-3.23-2h2.76l.37-2.55.53-.22c.44-.18.88-.44 1.34-.78l.45-.34 2.38.96 1.38-2.4-2.03-1.58.07-.56c.03-.26.06-.51.06-.78s-.03-.53-.06-.78l-.07-.56 2.03-1.58-1.39-2.4-2.39.96-.45-.35c-.42-.32-.87-.58-1.33-.77l-.52-.22-.37-2.55h-2.76l-.37 2.55-.53.21c-.44.19-.88.44-1.34.79l-.45.33-2.38-.95-1.39 2.39 2.03 1.58-.07.56a7 7 0 0 0-.06.79c0 .26.02.53.06.78l.07.56-2.03 1.58 1.38 2.4 2.39-.96.45.35c.43.33.86.58 1.33.77l.53.22.38 2.55z"></path>
                <circle cx="12" cy="12" r="3.5"></circle>
                </svg>
              </button>
              {gearNoticeId > 0 && (
                <span
                  key={gearNoticeId}
                  className="auto-replace-gear-notice"
                  role="status"
                >
                  {interfaceLanguage.auto_replace_gear_notice}
                </span>
              )}
            </div>
          </div>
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
  voiceParagraphCommand: state.transcript.voiceParagraphCommand,
  voiceIndentCommand: state.transcript.voiceIndentCommand,
  voiceCapitalizeCommand: state.transcript.voiceCapitalizeCommand,
  highlightContrastEnabled: state.transcript.highlightContrastEnabled,
  highlightSegmentsEnabled: state.transcript.highlightSegmentsEnabled,
  caretVisible: state.transcript.caretVisible,
});

const mapDispatchToProps = {
  toggleRule,
  appendFinalTranscript,
  setAutocorrect,
  setAllRules,
  setVoiceUndoEnabled,
  setVoiceUndoCommand,
  setVoiceParagraphCommand,
  setVoiceIndentCommand,
  setVoiceCapitalizeCommand,
  setHighlightContrastEnabled,
  setHighlightSegmentsEnabled,
  setCaretVisibility,
};

export default connect(mapStateToProps, mapDispatchToProps)(RulesComponent);
