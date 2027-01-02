function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        TravelBridge
      </div>

      <div className="navbar-links">
        <a href="/">Home</a>
        <a href="/explore">Explore</a>
        <a href="/plan">Plan a Trip</a>
        <a href="/translate">Translate</a>
      </div>

      <div className="navbar-actions">
        <a href="/login" className="login-link">
          Sign In
        </a>
        <a href="/register" className="signup-button">
          Get Started
        </a>
      </div>
    </nav>
  )
}

export default Navbar