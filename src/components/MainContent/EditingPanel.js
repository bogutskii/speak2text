import React, { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import {
  applyEditorialTextEdit,
  setEditorialEditPreview,
} from "../../actions/transcriptActions";
import {
  applyTextEdit,
  applyTextEdits,
  findTextEdits,
} from "../../utils/textEditing";
import InfoTooltip from "./InfoTooltip";

const editTypeTranslationKeys = {
  whitespace: "editor_type_whitespace",
  "punctuation-space": "editor_type_punctuation_space",
  capitalization: "editor_type_capitalization",
  "missing-space": "editor_type_missing_space",
  "missing-punctuation": "editor_type_missing_punctuation",
};

const formatEditValue = (value) => {
  if (!value) {
    return "∅";
  }

  const visibleValue = value.replace(/ /g, "␣").replace(/\t/g, "⇥");

  return visibleValue.length > 24
    ? `${visibleValue.slice(0, 24)}…`
    : visibleValue;
};


const isSameEditPosition = (firstEdit, secondEdit) =>
  firstEdit.type === secondEdit.type &&
  firstEdit.start === secondEdit.start &&
  firstEdit.end === secondEdit.end &&
  firstEdit.replacement === secondEdit.replacement;

const shiftSkippedEdits = (skippedEdits, appliedEdit) => {
  const removedLength = appliedEdit.end - appliedEdit.start;
  const positionDelta = appliedEdit.replacement.length - removedLength;

  return skippedEdits.map((edit) => {
    if (edit.end <= appliedEdit.start || positionDelta === 0) {
      return edit;
    }

    if (edit.start >= appliedEdit.end) {
      return {
        ...edit,
        start: edit.start + positionDelta,
        end: edit.end + positionDelta,
      };
    }

    return edit;
  });
};

const EditingPanel = ({
  finalTranscript,
  transcriptSegments,
  interfaceLanguage,
  applyEditorialTextEdit,
  setEditorialEditPreview,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [skippedEdits, setSkippedEdits] = useState([]);
  const allEdits = useMemo(
    () => findTextEdits(finalTranscript, transcriptSegments),
    [finalTranscript, transcriptSegments]
  );
  const visibleEdits = useMemo(
    () =>
      allEdits.filter(
        (edit) =>
          !skippedEdits.some((skippedEdit) =>
            isSameEditPosition(edit, skippedEdit)
          )
      ),
    [allEdits, skippedEdits]
  );
  const currentEdit = visibleEdits[0];

  useEffect(() => {
    if (!finalTranscript) {
      setSkippedEdits([]);
    }
  }, [finalTranscript]);

  const showEditPreview = (edit) => {
    setEditorialEditPreview({
      key: edit.key,
      type: edit.type,
      start: edit.start,
      end: edit.end,
    });
  };

  const clearEditPreview = () => {
    setEditorialEditPreview(null);
  };

  const applyEdit = (edit) => {
    clearEditPreview();
    setSkippedEdits((currentEdits) =>
      shiftSkippedEdits(currentEdits, edit)
    );
    const result = applyTextEdit(
      finalTranscript,
      transcriptSegments,
      edit
    );

    applyEditorialTextEdit(result.text, result.segments);
  };

  const applyAllEdits = () => {
    clearEditPreview();
    const orderedEdits = [...visibleEdits].sort(
      (firstEdit, secondEdit) =>
        secondEdit.start - firstEdit.start || secondEdit.end - firstEdit.end
    );

    setSkippedEdits((currentEdits) =>
      orderedEdits.reduce(
        (currentSkippedEdits, edit) =>
          shiftSkippedEdits(currentSkippedEdits, edit),
        currentEdits
      )
    );

    const result = applyTextEdits(
      finalTranscript,
      transcriptSegments,
      visibleEdits
    );

    applyEditorialTextEdit(result.text, result.segments);
  };

  const dismissEdit = (edit) => {
    clearEditPreview();
    setSkippedEdits((currentEdits) =>
      [...currentEdits, edit].slice(-100)
    );
  };

  const dismissAllEdits = () => {
    clearEditPreview();
    setSkippedEdits((currentEdits) =>
      [...currentEdits, ...visibleEdits].slice(-100)
    );
  };

  const skipCurrentEdit = () => {
    if (!currentEdit) {
      return;
    }

    clearEditPreview();
    setSkippedEdits((currentEdits) =>
      [...currentEdits, currentEdit].slice(-100)
    );
  };

  return (
    <div className="feature-card editing-panel">
      <div className="editing-panel-header-row">
        <button
          type="button"
          className="editing-panel-header"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((currentValue) => !currentValue)}
        >
          <span className="feature-card-title">
            {interfaceLanguage.editor_title}
          </span>
          <span className="editing-panel-meta">
            {visibleEdits.length > 0 && (
              <span className="editing-count">{visibleEdits.length}</span>
            )}
            <span
              className={`editing-chevron ${isOpen ? "is-open" : ""}`}
              aria-hidden="true"
            >
              ⌄
            </span>
          </span>
        </button>
        <InfoTooltip
          items={[
            interfaceLanguage.editor_help,
            interfaceLanguage.editor_manual_protected,
          ]}
        />
      </div>
      {isOpen && (
        <div className="editing-panel-content">
          {currentEdit ? (
            <>
              <div
                className="editing-current"
                onMouseEnter={() => showEditPreview(currentEdit)}
                onMouseLeave={clearEditPreview}
              >
                <span className="editing-type">
                  {
                    interfaceLanguage[
                      editTypeTranslationKeys[currentEdit.type]
                    ]
                  }
                </span>
                <span className="editing-diff">
                  <code>{formatEditValue(currentEdit.before)}</code>
                  <span aria-hidden="true">→</span>
                  <code>{formatEditValue(currentEdit.after)}</code>
                </span>
              </div>
              <div className="editing-actions">
                <button
                  type="button"
                  className="feature-secondary-button"
                  onClick={() => applyEdit(currentEdit)}
                >
                  {interfaceLanguage.editor_apply_next}
                </button>
                <button
                  type="button"
                  className="feature-secondary-button editing-apply-all"
                  onClick={applyAllEdits}
                >
                  {interfaceLanguage.editor_apply_all}
                </button>
                <button
                  type="button"
                  className="feature-secondary-button editing-skip"
                  onClick={skipCurrentEdit}
                >
                  {interfaceLanguage.editor_skip_next}
                </button>
                <button
                  type="button"
                  className="feature-secondary-button editing-dismiss-all"
                  onClick={dismissAllEdits}
                >
                  {interfaceLanguage.editor_dismiss_all}
                </button>
              </div>
              <div className="editing-list">
                {visibleEdits.slice(0, 8).map((edit) => (
                  <div
                    className="editing-list-row"
                    key={edit.key}
                    onMouseEnter={() => showEditPreview(edit)}
                    onMouseLeave={clearEditPreview}
                  >
                    <button
                      type="button"
                      className="editing-list-item editing-list-item-view"
                      title={interfaceLanguage.editor_view_edit}
                      aria-label={interfaceLanguage.editor_view_edit}
                      onClick={() => showEditPreview(edit)}
                      onFocus={() => showEditPreview(edit)}
                      onBlur={clearEditPreview}
                    >
                      <span>
                        {
                          interfaceLanguage[
                            editTypeTranslationKeys[edit.type]
                          ]
                        }
                      </span>
                      <code>{formatEditValue(edit.before)}</code>
                      <span aria-hidden="true">→</span>
                      <code>{formatEditValue(edit.after)}</code>
                    </button>
                    <div className="editing-item-actions">
                      <button
                        type="button"
                        className="editing-item-action editing-item-apply"
                        title={interfaceLanguage.editor_apply_edit}
                        aria-label={interfaceLanguage.editor_apply_edit}
                        onClick={() => applyEdit(edit)}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        className="editing-item-action editing-item-dismiss"
                        title={interfaceLanguage.editor_dismiss_edit}
                        aria-label={interfaceLanguage.editor_dismiss_edit}
                        onClick={() => dismissEdit(edit)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="editing-empty">
              {finalTranscript
                ? interfaceLanguage.editor_no_changes
                : interfaceLanguage.editor_no_text}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const mapStateToProps = (state) => ({
  finalTranscript: state.transcript.finalTranscript,
  transcriptSegments: state.transcript.transcriptSegments,
  interfaceLanguage: state.transcript.interfaceLanguage,
});

const mapDispatchToProps = {
  applyEditorialTextEdit,
  setEditorialEditPreview,
};

export default connect(mapStateToProps, mapDispatchToProps)(EditingPanel);
