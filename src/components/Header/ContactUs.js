import React, { useEffect, useRef, useState } from "react";
import { connect } from "react-redux";
import emailjs from "@emailjs/browser";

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

const ContactUsComponent = ({ interfaceLanguage, onClose }) => {
  const form = useRef();
  const closeTimeoutRef = useRef(null);
  const fadeTimeoutRef = useRef(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [status, setStatus] = useState("idle");
  const [isClosing, setIsClosing] = useState(false);
  const [isNameValid, setIsNameValid] = useState(true);
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [isMessageValid, setIsMessageValid] = useState(true);

  const text = (key) => interfaceLanguage?.[key] || FALLBACK_TEXT[key];
  const isSending = status === "sending";

  useEffect(() => {
    return () => {
      clearTimeout(closeTimeoutRef.current);
      clearTimeout(fadeTimeoutRef.current);
    };
  }, []);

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
    const message = e.target.value;
    setUserMessage(message);
    setIsMessageValid(message.trim().length > 0);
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
            <div className="input-container">
              <textarea
                name="message"
                className={`form-textarea${!isMessageValid ? " invalid" : ""}`}
                value={userMessage}
                onChange={handleSetUserMessage}
                disabled={isSending}
                required
              ></textarea>
              <label className="form-label top-10">{text("feedback_message")}</label>
            </div>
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
});

export const ContactUs = connect(mapStateToProps)(ContactUsComponent);
