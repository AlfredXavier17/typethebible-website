export default function Home({ onStart }) {
  return (
    <div id="home-page" className="home-page">
    <div className="home-content">
      <h1 className="home-title">📖 TypeTheBible</h1>
      <p className="home-tagline">Improve your typing while reading Scripture</p>

      <div className="home-description">
        <p>Practice typing with the entire Bible at your fingertips. Choose any book, chapter, or verse and improve your typing speed and accuracy while immersing yourself in God's Word.</p>

        <div className="home-features">
          <div className="feature-item">
            <span className="feature-icon">⌨️</span>
            <span>Real-time WPM & accuracy tracking</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📚</span>
            <span>Complete Bible - Old & New Testament</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📊</span>
            <span>Track your progress chapter by chapter</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🎯</span>
            <span>Accurate error tracking</span>
          </div>
        </div>

        <button onClick={onStart} className="cta-button">Start Typing Practice</button>
      </div>

      <div className="extension-promo">
        <h3>🌐 Check out our Browser Extension</h3>
        <p><strong>BibleVerse Gate</strong> - Block distracting sites with a mindful Bible verse typing challenge. Stay focused and grounded in faith before you enter.</p>
        <a href="https://bibleversegate.com" target="_blank" className="extension-link">Visit BibleVerse Gate →</a>
      </div>

      <div className="contact-section">
        <h3>💬 Contact & Support</h3>
        <p>Have questions, suggestions, or feedback? We'd love to hear from you!</p>
        <form action="https://formspree.io/f/mzzldkaz" method="POST" className="contact-form">
          <div className="form-group">
            <label htmlFor="email">Your email:</label>
            <input type="email" id="email" name="email" required placeholder="your@email.com" />
          </div>
          <div className="form-group">
            <label htmlFor="message">Your message:</label>
            <textarea id="message" name="message" required placeholder="Share your thoughts, report issues, or request features..." rows={5}></textarea>
          </div>
          <button type="submit" className="submit-button">Send Message</button>
        </form>
      </div>

      <footer className="home-footer">
        <p>typethebible.xyz - Made with faith and code ✝️</p>
        <p><a href="/privacy.html" style={{ color: "#666", textDecoration: "underline" }}>Privacy Policy</a></p>
      </footer>
    </div>
  </div>
  );
}
