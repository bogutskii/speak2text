import React from "react";
import { connect } from "react-redux";

function About({ interfaceLanguage }) {
  return (
    <div>
      <h1>{interfaceLanguage.about_title}</h1>
      <p>{interfaceLanguage.about_intro}</p>
      <h2>{interfaceLanguage.about_features_title}</h2>
      <ul>
        <li>{interfaceLanguage.about_feature_realtime}</li>
        <li>{interfaceLanguage.about_feature_languages}</li>
        <li>{interfaceLanguage.about_feature_interface}</li>
      </ul>
      <h2>{interfaceLanguage.about_author_title}</h2>
      <p>{interfaceLanguage.about_author_text}</p>
      <p>{interfaceLanguage.about_contact_text}</p>
      <a
        href="https://github.com/bogutskii"
        target="_blank"
        className="link-with-icon"
        rel="noreferrer noopener"
      >
        <img
          className="githubLogo"
          src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
          alt="GitHub"
        />
        {interfaceLanguage.about_github_link}
      </a>
      <p className="copyright">© {new Date().getFullYear()} Petr Bogutskii</p>
    </div>
  );
}

const mapStateToProps = (state) => ({
  interfaceLanguage: state.transcript.interfaceLanguage,
});

export default connect(mapStateToProps)(About);
