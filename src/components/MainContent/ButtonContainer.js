import React from "react";
import { connect } from "react-redux";
import {
  toggleListening,
  resetTranscript,
  copyTranscriptToClipboard,
} from "../../actions/transcriptActions";
import LanguageRecognitionSelector from "./LanguageRecognitionSelector";
const ButtonContainer = ({
  isListening,
  resetTranscript,
  toggleListening,
  copyTranscriptToClipboard,
  interfaceLanguage,
}) => {
  return (
    <div className="button-container">
      <button
        className={`glow-button ${isListening ? "stop" : "start"}`}
        onClick={toggleListening}
      >
        {isListening
          ? interfaceLanguage.stop_button_text
          : interfaceLanguage.start_button_text}
      </button>
      <button className="glow-button reset" onClick={resetTranscript}>
        {interfaceLanguage.reset_button_text}
      </button>
      <button className="glow-button copy" onClick={copyTranscriptToClipboard}>
        {interfaceLanguage.copy_button_text}
      </button>
      <LanguageRecognitionSelector />
    </div>
  );
};

const mapStateToProps = (state) => ({
  isListening: state.transcript.isListening,
  interfaceLanguage: state.transcript.interfaceLanguage,
});

const mapDispatchToProps = {
  toggleListening,
  resetTranscript,
  copyTranscriptToClipboard,
};

export default connect(mapStateToProps, mapDispatchToProps)(ButtonContainer);
