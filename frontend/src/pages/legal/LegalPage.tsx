import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const content = {
  '/terms': {
    title: 'Terms of Service',
    intro: 'These draft terms describe the intended use of the CollabX frontend demo. They are not a binding production agreement.',
    sections: [
      ['Using the demo', 'You may use this frontend to explore the product interface, create local demo projects, edit sample files and try simulated room interactions.'],
      ['Your content', 'Project and editor changes in this demo are stored in your browser. Do not use the demo to store confidential, regulated or production data.'],
      ['Service availability', 'Authentication, execution, sharing, chat, voice and presence are illustrative frontend behaviors. They are not backed by a production service and may change or reset.'],
    ],
  },
  '/privacy': {
    title: 'Privacy Policy',
    intro: 'This frontend demo stores limited account and project state locally in the browser. No production account service is connected.',
    sections: [
      ['Local storage', 'Demo identity and project data are stored in localStorage. An unfinished signup draft is stored for up to 24 hours. Passwords are not written to localStorage or sessionStorage.'],
      ['Network services', 'The frontend does not send demo credentials, code or chat messages to a CollabX backend. Google Fonts are loaded from Google Fonts when a network connection is available.'],
      ['Control', 'Clear this site’s browser storage to remove locally stored demo data. This demo does not provide account export, deletion requests or production privacy controls.'],
    ],
  },
  '/cookies': {
    title: 'Cookie Policy',
    intro: 'The demo uses browser storage rather than a production cookie-based account session.',
    sections: [
      ['Preferences', 'The theme preference, cookie-notice dismissal and demo session are stored locally in your browser.'],
      ['Signup draft', 'A non-sensitive signup draft can be resumed for up to 24 hours. Passwords are never included in that draft.'],
      ['Managing data', 'You can clear browser site data at any time. Clearing it will also remove your saved demo projects and theme preference.'],
    ],
  },
};

export function LegalPage() {
  const { pathname } = useLocation();
  const page = content[pathname as keyof typeof content] || content['/terms'];
  return <main id="main-content" className="legal-page">
    <div className="legal-container">
      <Link className="legal-back" to="/"><ArrowLeft size={15}/> Back to CollabX</Link>
      <span className="eyebrow">COLLABX · DEMO DOCUMENTATION</span>
      <h1>{page.title}</h1>
      <p className="legal-intro">{page.intro}</p>
      <div className="legal-sections">{page.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</div>
      <p className="legal-disclaimer">These pages are demo copy for the frontend prototype and should be replaced with reviewed legal documents before a public launch.</p>
    </div>
  </main>;
}
