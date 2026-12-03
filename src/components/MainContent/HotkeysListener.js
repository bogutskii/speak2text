import { useEffect } from "react";
import { connect } from "react-redux";
import {
  copyTranscriptToClipboard,
  resetTranscript,
  toggleListening,
  undoLastTranscriptSegment,
} from "../../actions/transcriptActions";

const getPressedDigit = (event) => {
  if (/^Digit[0-9]$/.test(event.code)) {
    return event.code.replace("Digit", "");
  }

  if (/^Numpad[0-9]$/.test(event.code)) {
    return event.code.replace("Numpad", "");
  }

  return event.key;
};

const HotkeysListener = ({
  hotkeysEnabled,
  hotkeys,
  toggleListening,
  resetTranscript,
  undoLastTranscriptSegment,
  copyTranscriptToClipboard,
}) => {
  useEffect(() => {
    if (!hotkeysEnabled) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (
        !event.ctrlKey ||
        !event.shiftKey ||
        event.altKey ||
        event.metaKey ||
        event.repeat
      ) {
        return;
      }

      const pressedDigit = getPressedDigit(event);
      const actionName = Object.keys(hotkeys).find(
        (name) => hotkeys[name].enabled && hotkeys[name].key === pressedDigit
      );

      if (!actionName) {
        return;
      }

      event.preventDefault();

      if (actionName === "startStop") {
        toggleListening();
      } else if (actionName === "reset") {
        resetTranscript();
      } else if (actionName === "undo") {
        undoLastTranscriptSegment();
      } else if (actionName === "copy") {
        copyTranscriptToClipboard();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    hotkeysEnabled,
    hotkeys,
    toggleListening,
    resetTranscript,
    undoLastTranscriptSegment,
    copyTranscriptToClipboard,
  ]);

  return null;
};

const mapStateToProps = (state) => ({
  hotkeysEnabled: state.transcript.hotkeysEnabled,
  hotkeys: state.transcript.hotkeys,
});

const mapDispatchToProps = {
  toggleListening,
  resetTranscript,
  undoLastTranscriptSegment,
  copyTranscriptToClipboard,
};

export default connect(mapStateToProps, mapDispatchToProps)(HotkeysListener);
