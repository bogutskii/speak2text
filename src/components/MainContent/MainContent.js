import React from "react";
import AudioVisualizer from "./AudioVisualizer";
import ButtonContainer from "./ButtonContainer";
import SpeechRecognitionComponent from "./SpeechRecognitionComponent";
import Toast from "./Toast";
import RulesComponent from "./RulesComponent";
import HotkeysListener from "./HotkeysListener";

export const MainContent = () => {
    return (
    <div className="main-content">
        <AudioVisualizer />
        <HotkeysListener />
        <ButtonContainer />
        <Toast />
        <div className="recognition-container">
            <SpeechRecognitionComponent />
            <RulesComponent />
        </div>
    </div>
    );
};

export default MainContent;
