import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { connect } from "react-redux";
import {
  setRecognitionLanguage,
  toggleRecognitionLanguageFavorite,
} from "../../actions/transcriptActions";

const LanguageRecognitionSelector = ({
  recognitionLanguage,
  interfaceLanguage,
  currentRecognitionLanguage,
  favoriteRecognitionLanguages,
  setRecognitionLanguage,
  toggleRecognitionLanguageFavorite,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const currentLanguage =
    recognitionLanguage.find(
      (language) => language.code === currentRecognitionLanguage
    ) || recognitionLanguage[0];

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
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      setDropdownPosition(null);
      return undefined;
    }

    const updateDropdownPosition = () => {
      if (!containerRef.current) {
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const horizontalPadding = 10;
      const width = Math.min(300, window.innerWidth - horizontalPadding * 2);
      const maxLeft = window.innerWidth - width - horizontalPadding;
      const left = Math.max(
        horizontalPadding,
        Math.min(rect.right - width, maxLeft)
      );

      const top = rect.bottom + 6;

      setDropdownPosition({
        top,
        left,
        width,
        maxHeight: Math.max(180, window.innerHeight - top - 10),
      });
    };

    updateDropdownPosition();
    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);

    return () => {
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const { favoriteLanguages, otherLanguages } = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const favorites = new Set(favoriteRecognitionLanguages);
    const filteredLanguages = recognitionLanguage.filter((language) => {
      if (!normalizedQuery) {
        return true;
      }

      return [language.name, language.nativeName, language.code]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });

    return filteredLanguages.reduce(
      (result, language) => {
        if (favorites.has(language.code)) {
          result.favoriteLanguages.push(language);
        } else {
          result.otherLanguages.push(language);
        }

        return result;
      },
      { favoriteLanguages: [], otherLanguages: [] }
    );
  }, [recognitionLanguage, favoriteRecognitionLanguages, searchQuery]);

  const handleSelectLanguage = (languageCode) => {
    setRecognitionLanguage(languageCode);
    setIsOpen(false);
    setSearchQuery("");
  };

  const renderLanguage = (language) => {
    const isFavorite = favoriteRecognitionLanguages.includes(language.code);
    const isCurrent = language.code === currentRecognitionLanguage;

    return (
      <div className="language-option-row" key={language.code}>
        <button
          type="button"
          className={`language-favorite-button ${isFavorite ? "is-favorite" : ""}`}
          aria-label={
            isFavorite
              ? interfaceLanguage.unfavorite_language
              : interfaceLanguage.favorite_language
          }
          title={
            isFavorite
              ? interfaceLanguage.unfavorite_language
              : interfaceLanguage.favorite_language
          }
          onClick={() => toggleRecognitionLanguageFavorite(language.code)}
        >
          {isFavorite ? "★" : "☆"}
        </button>
        <button
          type="button"
          className={`language-option ${isCurrent ? "is-current" : ""}`}
          onClick={() => handleSelectLanguage(language.code)}
        >
          <span className="language-option-name">{language.nativeName}</span>
          {language.name !== language.nativeName && (
            <span className="language-option-meta">{language.name}</span>
          )}
        </button>
      </div>
    );
  };

  const hasFavorites = favoriteLanguages.length > 0;
  const hasResults = hasFavorites || otherLanguages.length > 0;
  const showSections = !searchQuery.trim() && hasFavorites;

  return (
    <div className="language-selector" ref={containerRef}>
      <button
        type="button"
        className="language-select-button"
        aria-label={interfaceLanguage.labelRecognition}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="language-select-value">
          {currentLanguage?.nativeName || currentRecognitionLanguage}
        </span>
        <span className="language-select-arrow" aria-hidden="true">
          ▾
        </span>
      </button>
      {isOpen && dropdownPosition && (
        <div
          className="language-dropdown"
          style={{
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            width: dropdownPosition.width,
            maxHeight: dropdownPosition.maxHeight,
          }}
        >
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={interfaceLanguage.search_language}
            className="language-search-input"
          />
          <div className="language-options" role="listbox">
            {showSections && (
              <div className="language-section-title">
                {interfaceLanguage.recognition_favorites}
              </div>
            )}
            {favoriteLanguages.map(renderLanguage)}
            {showSections && otherLanguages.length > 0 && (
              <div className="language-section-title">
                {interfaceLanguage.recognition_all_languages}
              </div>
            )}
            {otherLanguages.map(renderLanguage)}
            {!hasResults && (
              <div className="language-no-results">
                {interfaceLanguage.no_languages_found}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const mapStateToProps = (state) => ({
  recognitionLanguage: state.transcript.recognitionLanguage,
  interfaceLanguage: state.transcript.interfaceLanguage,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  favoriteRecognitionLanguages: state.transcript.favoriteRecognitionLanguages,
});

const mapDispatchToProps = {
  setRecognitionLanguage,
  toggleRecognitionLanguageFavorite,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(LanguageRecognitionSelector);
