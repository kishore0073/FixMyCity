import { StrictMode, Component } from 'react';
import { createRoot }  from 'react-dom/client';
import { Provider }    from 'react-redux';
import store  from './redux/store';
import App    from './App';
import './index.css';

// ── Error Boundary: shows actual crash message instead of blank white page ────
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          fontFamily: 'monospace', padding: '2rem', maxWidth: '800px', margin: '0 auto',
          background: '#fff1f2', border: '2px solid #fca5a5', borderRadius: '1rem', marginTop: '2rem'
        }}>
          <h2 style={{ color: '#dc2626', marginBottom: '1rem' }}>⚠️ App crashed — see error below</h2>
          <pre style={{ background: '#fee2e2', padding: '1rem', borderRadius: '0.5rem',
            overflowX: 'auto', fontSize: '0.8rem', color: '#991b1b' }}>
            {this.state.error?.toString()}
            {this.state.error?.stack && '\n\n' + this.state.error.stack}
          </pre>
          <button onClick={() => this.setState({ error: null })}
            style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', background: '#dc2626',
              color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);
