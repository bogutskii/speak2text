import React, { useState } from "react";
import { connect } from "react-redux";
import Modal from "../Modal";
import {
  setHotkeysEnabled,
  updateHotkey,
} from "../../actions/transcriptActions";

const hotkeyActions = [
  { name: "startStop", labelKey: "hotkey_start_stop" },
  { name: "reset", labelKey: "hotkey_reset" },
  { name: "undo", labelKey: "hotkey_undo" },
  { name: "copy", labelKey: "hotkey_copy" },
];

const availableKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

const HotkeysSettings = ({
  hotkeysEnabled,
  hotkeys,
  interfaceLanguage,
  setHotkeysEnabled,
  updateHotkey,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const usedKeys = Object.values(hotkeys).map((binding) => binding.key);

  return (
    <>
      <button
        className="feature-secondary-button hotkeys-open-button"
        onClick={() => setIsOpen(true)}
      >
        {interfaceLanguage.hotkeys_configure || interfaceLanguage.hotkeys_button}
      </button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="hotkeys-settings">
          <h3>{interfaceLanguage.hotkeys_title}</h3>
          <label className="hotkeys-master-toggle">
            <input
              type="checkbox"
              checked={hotkeysEnabled}
              onChange={(event) => setHotkeysEnabled(event.target.checked)}
            />
            <span>{interfaceLanguage.hotkeys_enabled}</span>
          </label>
          <div className="hotkeys-list">
            {hotkeyActions.map((action) => {
              const binding = hotkeys[action.name];

              return (
                <div className="hotkey-row" key={action.name}>
                  <label className="hotkey-label">
                    <input
                      type="checkbox"
                      checked={binding.enabled}
                      disabled={!hotkeysEnabled}
                      onChange={(event) =>
                        updateHotkey(action.name, {
                          enabled: event.target.checked,
                        })
                      }
                    />
                    <span>{interfaceLanguage[action.labelKey]}</span>
                  </label>
                  <div className="hotkey-binding">
                    <span>Ctrl+Shift+</span>
                    <select
                      value={binding.key}
                      disabled={!hotkeysEnabled || !binding.enabled}
                      onChange={(event) =>
                        updateHotkey(action.name, { key: event.target.value })
                      }
                    >
                      {availableKeys.map((key) => (
                        <option
                          key={key}
                          value={key}
                          disabled={
                            key !== binding.key && usedKeys.includes(key)
                          }
                        >
                          {key}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="hotkeys-note">{interfaceLanguage.hotkeys_note}</p>
        </div>
      </Modal>
    </>
  );
};

const mapStateToProps = (state) => ({
  hotkeysEnabled: state.transcript.hotkeysEnabled,
  hotkeys: state.transcript.hotkeys,
  interfaceLanguage: state.transcript.interfaceLanguage,
});

const mapDispatchToProps = {
  setHotkeysEnabled,
  updateHotkey,
};

export default connect(mapStateToProps, mapDispatchToProps)(HotkeysSettings);
