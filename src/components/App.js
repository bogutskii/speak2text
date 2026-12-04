import React from "react";
import { useSelector } from "react-redux";
import "./App.css";
import Header from "./Header/Header";
import MainContent from "./MainContent/MainContent";

const APP_VERSION = "26.12.3.1";

function App() {
  const footerAuthor = useSelector(
    (state) => state.transcript.interfaceLanguage.footer_author
  );

  return (
    <div className="app-container">
      <Header />
      <MainContent />
      <footer className="app-footer">
        <span className="app-footer-product">Speak2Text</span>
        <span className="app-footer-version">v{APP_VERSION}</span>
        <span className="app-footer-separator" aria-hidden="true">
          ·
        </span>
        <a
          className="app-footer-author"
          href="https://github.com/bogutskii"
          target="_blank"
          rel="noreferrer noopener"
        >
          {footerAuthor}
        </a>
      </footer>
    </div>
  );
}

export default App;
