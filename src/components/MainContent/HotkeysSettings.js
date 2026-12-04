import React from "react";
import { connect } from "react-redux";
import { updateHotkey } from "../../actions/transcriptActions";

const hotkeyActions = [
  { name: "startStop", labelKey: "hotkey_start_stop" },
  { name: "reset", labelKey: "hotkey_reset" },
  { name: "undo", labelKey: "hotkey_undo" },
  { name: "copy", labelKey: "hotkey_copy" },
];

const availableKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

const HotkeysSettings = ({
  hotkeys,
  interfaceLanguage,
  updateHotkey,
}) => {
  const usedKeys = Object.values(hotkeys).map((binding) => binding.key);

  return (
    <div className="hotkeys-settings hotkeys-settings-inline">
      <div className="hotkeys-list">
        {hotkeyActions.map((action) => {
          const binding = hotkeys[action.name];

          return (
            <div className="hotkey-row" key={action.name}>
              <label className="hotkey-label">
                <input
                  type="checkbox"
                  checked={binding.enabled}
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
                  disabled={!binding.enabled}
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
    </div>
  );
};

const mapStateToProps = (state) => ({
  hotkeys: state.transcript.hotkeys,
  interfaceLanguage: state.transcript.interfaceLanguage,
});

const mapDispatchToProps = {
  updateHotkey,
};

export default connect(mapStateToProps, mapDispatchToProps)(HotkeysSettings);
