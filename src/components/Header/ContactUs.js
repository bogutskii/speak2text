import React, { useCallback, useEffect, useRef, useState } from "react";
import { connect } from "react-redux";
import emailjs from "@emailjs/browser";
import { toggleListening } from "../../actions/transcriptActions";

const FALLBACK_TEXT = {
  feedback_title: "Feedback",
  feedback_name: "Name",
  feedback_email: "Email",
  feedback_message: "Message",
  feedback_send: "Send",
  feedback_sending: "Sending...",
  feedback_success: "Feedback sent successfully.",
  feedback_error: "Could not send feedback. Please try again later.",
  feedback_manual: "Or email us manually at",
};

const SUPPORT_EMAIL = "sl9site@gmail.com";

const normalizeDictationText = (value) =>
  (value || "").replace(/\s+/g, " ").trim();

const ContactUsComponent = ({
  interfaceLanguage,
  currentRecognitionLanguage,
  isListening,
  toggleListening,
  onClose,
}) => {
  const form = useRef();
  const closeTimeoutRef = useRef(null);
  const fadeTimeoutRef = useRef(null);
  const copyTimeoutRef = useRef(null);
  const messageTextareaRef = useRef(null);
  const messageSelectionRef = useRef(null);
  const messageRecognitionRef = useRef(null);
  const shouldDictateRef = useRef(false);
  const dictationBeforeRef = useRef("");
  const dictationAfterRef = useRef("");
  const dictatedFinalRef = useRef("");
  const dictatedInterimRef = useRef("");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [status, setStatus] = useState("idle");
  const [isClosing, setIsClosing] = useState(false);
  const [isNameValid, setIsNameValid] = useState(true);
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [isMessageValid, setIsMessageValid] = useState(true);
  const [isMessageDictating, setIsMessageDictating] = useState(false);
  const [isMessageCopied, setIsMessageCopied] = useState(false);
  const [messageDictationError, setMessageDictationError] = useState(null);

  const text = (key) => interfaceLanguage?.[key] || FALLBACK_TEXT[key];
  const isSending = status === "sending";

  const syncDictatedMessage = useCallback(() => {
    const dictatedText = [dictatedFinalRef.current, dictatedInterimRef.current]
      .filter(Boolean)
      .join(" ");
    const beforeCursor = dictationBeforeRef.current;
    const afterCursor = dictationAfterRef.current;
    let insertedText = dictatedText;

    if (insertedText) {
      if (beforeCursor && !/\s$/.test(beforeCursor)) {
        insertedText = ` ${insertedText}`;
      }

      if (!afterCursor) {
        insertedText = `${insertedText} `;
      } else if (!/^\s/.test(afterCursor) && !/^[,.!?…:;)\]]/.test(afterCursor)) {
        insertedText = `${insertedText} `;
      }
    }

    const nextMessage = `${beforeCursor}${insertedText}${afterCursor}`;

    setUserMessage(nextMessage);
    setIsMessageValid(nextMessage.trim().length > 0);

    window.requestAnimationFrame(() => {
      const textarea = messageTextareaRef.current;

      if (!textarea) {
        return;
      }

      const caretPosition = `${dictationBeforeRef.current}${insertedText}`.length;
      textarea.setSelectionRange(caretPosition, caretPosition);
    });
  }, []);

  const appendFinalDictation = useCallback((value) => {
    const normalizedText = normalizeDictationText(value);

    if (!normalizedText) {
      return;
    }

    dictatedFinalRef.current = [dictatedFinalRef.current, normalizedText]
      .filter(Boolean)
      .join(" ");
  }, []);

  const getMessageRecognition = useCallback(() => {
    const SpeechRecognitionImplementation =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionImplementation) {
      return null;
    }

    if (!messageRecognitionRef.current) {
      const recognition = new SpeechRecognitionImplementation();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let interimTranscript = "";

        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          const transcript = result[0].transcript;

          if (result.isFinal) {
            appendFinalDictation(transcript);
          } else {
            interimTranscript += transcript;
          }
        }

        dictatedInterimRef.current = normalizeDictationText(interimTranscript);
        syncDictatedMessage();
      };

      recognition.onend = () => {
        if (dictatedInterimRef.current) {
          appendFinalDictation(dictatedInterimRef.current);
          dictatedInterimRef.current = "";
          syncDictatedMessage();
        }

        if (shouldDictateRef.current) {
          window.setTimeout(() => {
            try {
              recognition.start();
            } catch (error) {}
          }, 0);
        } else {
          setIsMessageDictating(false);
        }
      };

      recognition.onerror = () => {
        shouldDictateRef.current = false;
        setIsMessageDictating(false);
        setMessageDictationError("microphone");
      };

      messageRecognitionRef.current = recognition;
    }

    return messageRecognitionRef.current;
  }, [appendFinalDictation, syncDictatedMessage]);

  const stopMessageDictation = useCallback(() => {
    shouldDictateRef.current = false;
    setIsMessageDictating(false);

    try {
      messageRecognitionRef.current?.stop();
    } catch (error) {}
  }, []);

  const clearDictationSession = useCallback(() => {
    dictationBeforeRef.current = "";
    dictationAfterRef.current = "";
    dictatedFinalRef.current = "";
    dictatedInterimRef.current = "";
    messageSelectionRef.current = null;
  }, []);

  const captureMessageSelection = () => {
    const textarea = messageTextareaRef.current;

    if (!textarea) {
      return;
    }

    messageSelectionRef.current = {
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    };
  };

  const startMessageDictation = () => {
    const recognition = getMessageRecognition();

    if (!recognition) {
      setMessageDictationError("unsupported");
      return;
    }

    const textarea = messageTextareaRef.current;
    const storedSelection = messageSelectionRef.current;
    const hasCurrentSelection = Boolean(
      textarea && (textarea.selectionStart !== 0 || textarea.selectionEnd !== 0)
    );
    const hasStoredSelection = Boolean(
      storedSelection &&
        storedSelection.start <= userMessage.length &&
        storedSelection.end <= userMessage.length
    );
    const selectionStart = hasCurrentSelection
      ? textarea.selectionStart
      : hasStoredSelection
      ? storedSelection.start
      : userMessage.length;
    const selectionEnd = hasCurrentSelection
      ? textarea.selectionEnd
      : hasStoredSelection
      ? storedSelection.end
      : userMessage.length;

    dictationBeforeRef.current = userMessage.slice(0, selectionStart);
    dictationAfterRef.current = userMessage.slice(selectionEnd);
    dictatedFinalRef.current = "";
    dictatedInterimRef.current = "";
    setMessageDictationError(null);

    if (isListening) {
      toggleListening();
    }

    recognition.lang = currentRecognitionLanguage;
    shouldDictateRef.current = true;
    setIsMessageDictating(true);

    window.setTimeout(() => {
      try {
        recognition.start();
      } catch (error) {
        shouldDictateRef.current = false;
        setIsMessageDictating(false);
        setMessageDictationError("microphone");
      }
    }, isListening ? 150 : 0);
  };

  const resetMessageDictation = () => {
    stopMessageDictation();
    clearDictationSession();
    setUserMessage("");
    setIsMessageValid(true);
  };

  const copyMessage = () => {
    if (!userMessage.trim()) {
      return;
    }

    navigator.clipboard
      .writeText(userMessage)
      .then(() => {
        setIsMessageCopied(true);
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = setTimeout(() => {
          setIsMessageCopied(false);
        }, 1000);
      })
      .catch((error) => {
        console.error("Unable to copy feedback message", error);
      });
  };

  useEffect(() => {
    return () => {
      clearTimeout(closeTimeoutRef.current);
      clearTimeout(fadeTimeoutRef.current);
      clearTimeout(copyTimeoutRef.current);
      stopMessageDictation();
    };
  }, [stopMessageDictation]);

  const handleSetUserName = (e) => {
    const name = e.target.value;
    setUserName(name);
    setIsNameValid(name.trim().length > 0);
  };

  const handleSetUserEmail = (e) => {
    const email = e.target.value;
    setUserEmail(email);

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    setIsEmailValid(emailRegex.test(email));
  };

  const handleSetUserMessage = (e) => {
    if (isMessageDictating) {
      stopMessageDictation();
      clearDictationSession();
    }

    const message = e.target.value;
    setUserMessage(message);
    setIsMessageValid(message.trim().length > 0);
    messageSelectionRef.current = {
      start: e.target.selectionStart,
      end: e.target.selectionEnd,
    };
  };

  const finishSuccessfully = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsClosing(true);
      fadeTimeoutRef.current = setTimeout(() => {
        if (onClose) {
          onClose();
        }
      }, 420);
    }, 1400);
  };

  const sendEmail = async (e) => {
    e.preventDefault();

    if (isSending) {
      return;
    }

    const isNameFilled = userName.trim().length > 0;
    const isEmailFilled = userEmail.match(
      /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/
    );
    const isMessageFilled = userMessage.trim().length > 0;

    setIsNameValid(isNameFilled);
    setIsEmailValid(!!isEmailFilled);
    setIsMessageValid(isMessageFilled);

    if (!isNameFilled || !isEmailFilled || !isMessageFilled) {
      return;
    }

    stopMessageDictation();
    clearDictationSession();
    setStatus("sending");

    try {
      const result = await emailjs.sendForm(
        "service_6ty0ewo",
        "template_mz6bf2d",
        form.current,
        "3ud4mthkwWMTWYacT"
      );

      if (result.status !== 200) {
        throw new Error(result.text || "Unexpected EmailJS response");
      }

      setUserEmail("");
      setUserName("");
      setUserMessage("");
      setStatus("success");
      finishSuccessfully();
    } catch (error) {
      console.error("Unable to send feedback", error);
      setStatus("error");
    }
  };

  return (
    <div className={`contact-form-wrapper ${isClosing ? "is-closing" : ""}`}>
      <h1>{text("feedback_title")}</h1>
      <div className="contact-form-container">
        <form name="contactFormId" ref={form} onSubmit={sendEmail} className="contact-form feedback-form">
          <div className="left-column">
            <div className="input-container">
              <input
                type="text"
                name="user_name"
                className={`form-input ${!isNameValid ? "invalid" : ""}`}
                value={userName}
                onChange={handleSetUserName}
                disabled={isSending}
                required
              />
              <label className="form-label">{text("feedback_name")}</label>
            </div>
            <div className="input-container mt-20">
              <input
                type="email"
                name="user_email"
                className={`form-input ${!isEmailValid ? "invalid" : ""}`}
                value={userEmail}
                onChange={handleSetUserEmail}
                disabled={isSending}
                required
              />
              <label className="form-label">{text("feedback_email")}</label>
            </div>
          </div>
          <div className="right-column">
            <div className="input-container feedback-message-container">
              <textarea
                ref={messageTextareaRef}
                name="message"
                className={`form-textarea feedback-message-textarea${!isMessageValid ? " invalid" : ""}`}
                value={userMessage}
                onChange={handleSetUserMessage}
                onFocus={captureMessageSelection}
                onClick={captureMessageSelection}
                onSelect={captureMessageSelection}
                disabled={isSending}
                required
              ></textarea>
              <label className="form-label top-10">{text("feedback_message")}</label>
            </div>
            <div className="feedback-dictation-controls">
              <button
                type="button"
                className={`glow-button feedback-dictation-button ${isMessageDictating ? "stop" : "start"}`}
                onClick={isMessageDictating ? stopMessageDictation : startMessageDictation}
                disabled={isSending}
                aria-pressed={isMessageDictating}
              >
                {isMessageDictating
                  ? interfaceLanguage.stop_button_text
                  : interfaceLanguage.start_button_text}
              </button>
              <button
                type="button"
                className="glow-button feedback-dictation-button reset"
                onClick={resetMessageDictation}
                disabled={isSending || (!userMessage && !isMessageDictating)}
              >
                {interfaceLanguage.reset_button_text}
              </button>
              <button
                type="button"
                className="glow-button feedback-dictation-button copy"
                onClick={copyMessage}
                disabled={isSending || !userMessage.trim()}
              >
                {isMessageCopied ? "✓" : interfaceLanguage.copy_button_text}
              </button>
            </div>
            {messageDictationError && (
              <div className="feedback-status feedback-error" role="alert">
                {messageDictationError === "unsupported"
                  ? interfaceLanguage.speech_not_supported
                  : interfaceLanguage.microphone_error_text}
              </div>
            )}
            <div className="feedback-actions">
              <input
                type="submit"
                value={isSending ? text("feedback_sending") : text("feedback_send")}
                className="glow-button regular feedback-submit"
                disabled={isSending}
              />
            </div>
            {status === "success" && (
              <div className="feedback-status feedback-success" role="status">
                {text("feedback_success")}
              </div>
            )}
            {status === "error" && (
              <div className="feedback-status feedback-error" role="alert">
                <span>{text("feedback_error")}</span>
                <span>
                  {text("feedback_manual")}{" "}
                  <a
                    className="feedback-manual-link"
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                      "Speak2Text feedback"
                    )}`}
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </span>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

const mapStateToProps = (state) => ({
  interfaceLanguage: state.transcript.interfaceLanguage,
  currentRecognitionLanguage: state.transcript.currentRecognitionLanguage,
  isListening: state.transcript.isListening,
});

const mapDispatchToProps = {
  toggleListening,
};

export const ContactUs = connect(
  mapStateToProps,
  mapDispatchToProps
)(ContactUsComponent);
