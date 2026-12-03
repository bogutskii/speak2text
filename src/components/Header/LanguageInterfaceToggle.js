import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  setCurrentInterface,
  loadLanguageFile,
} from '../../actions/transcriptActions';

const interfaceLanguages = [
  { code: 'en', shortName: 'EN', nativeName: 'English' },
  { code: 'ukr', shortName: 'UA', nativeName: 'Українська' },
  { code: 'ru', shortName: 'RU', nativeName: 'Русский' },
];

const LanguageInterfaceToggle = () => {
  const currentInterfaceLanguage = useSelector(
    (state) => state.transcript.currentInterfaceLanguage
  );
  const interfaceLanguage = useSelector(
    (state) => state.transcript.interfaceLanguage
  );
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleInterfaceChange = (languageCode) => {
    if (currentInterfaceLanguage !== languageCode) {
      dispatch(loadLanguageFile(languageCode));
      dispatch(setCurrentInterface(languageCode));
    }
    setIsOpen(false);
  };

  const currentLanguage =
    interfaceLanguages.find(
      (language) => language.code === currentInterfaceLanguage
    ) || interfaceLanguages[0];

  return (
    <div className="interface-language-toggle" ref={containerRef}>
      <button
        type="button"
        className="interface-language-button"
        aria-label={interfaceLanguage.interface_language}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span>{currentLanguage.shortName}</span>
        <span className="interface-language-arrow" aria-hidden="true">
          ▾
        </span>
      </button>
      {isOpen && (
        <div className="interface-language-menu" role="menu">
          {interfaceLanguages.map((language) => (
            <button
              key={language.code}
              type="button"
              role="menuitemradio"
              aria-checked={language.code === currentInterfaceLanguage}
              className={`interface-language-option ${
                language.code === currentInterfaceLanguage ? 'is-current' : ''
              }`}
              onClick={() => handleInterfaceChange(language.code)}
            >
              <span className="interface-language-short">
                {language.shortName}
              </span>
              <span>{language.nativeName}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageInterfaceToggle;
