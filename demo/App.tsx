import React, { useState } from 'react';
import {
  TranslationProvider,
  Text,
  Heading,
  Button,
  Label,
  Link,
  useTranslationStatus,
} from '../src';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'sw', name: 'Swahili' },
  { code: 'yo', name: 'Yoruba' },
  { code: 'am', name: 'Amharic' },
];

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="code-block">{children}</pre>
  );
}

function ModelStatus() {
  const { isModelLoading, isModelReady, modelLoadProgress } = useTranslationStatus();

  if (isModelLoading) {
    return (
      <div>
        <span className="status-badge loading">
          <span className="dot" />
          Loading... {Math.round(modelLoadProgress)}%
        </span>
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${modelLoadProgress}%` }} />
          </div>
          <div className="progress-text">~600MB model, cached after first load</div>
        </div>
      </div>
    );
  }

  if (isModelReady) {
    return (
      <span className="status-badge ready">
        <span className="dot" />
        Ready
      </span>
    );
  }

  return null;
}

function DemoSection({ title, code, children }: { title: string; code: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 600 }}>{title}</h3>
      <div className="demo-grid">
        <div className="demo-panel">
          <div className="demo-panel-header">Code</div>
          <div className="demo-panel-content">
            <CodeBlock>{code}</CodeBlock>
          </div>
        </div>
        <div className="demo-panel">
          <div className="demo-panel-header">Output</div>
          <div className="demo-panel-content live-preview">{children}</div>
        </div>
      </div>
    </div>
  );
}

function DemoContent() {
  return (
    <>
      <DemoSection
        title="Headings"
        code={`<Heading level={1}>Welcome to our platform</Heading>
<Heading level={2}>Built for global teams</Heading>`}
      >
        <Heading level={1}>Welcome to our platform</Heading>
        <Heading level={2}>Built for global teams</Heading>
      </DemoSection>

      <DemoSection
        title="Text"
        code={`<Text as="p">
  Our platform helps businesses reach
  customers worldwide with automatic
  translation.
</Text>`}
      >
        <Text as="p">
          Our platform helps businesses reach customers worldwide with automatic translation.
        </Text>
      </DemoSection>

      <DemoSection
        title="Buttons"
        code={`<Button>Get Started</Button>
<Button className="secondary">Learn More</Button>`}
      >
        <Button>Get Started</Button>
        {' '}
        <Button style={{ background: 'transparent', color: '#2d3748', border: '1px solid #e5e7eb' }}>Learn More</Button>
      </DemoSection>

      <DemoSection
        title="Form Labels"
        code={`<Label htmlFor="email">Email Address</Label>
<input id="email" type="email" />`}
      >
        <Label htmlFor="demo-email">Email Address</Label>
        <input id="demo-email" type="email" placeholder="you@example.com" />
      </DemoSection>

      <DemoSection
        title="Links"
        code={`<Link href="/pricing">View Pricing</Link>
<Link href="/docs">Documentation</Link>`}
      >
        <Link href="#">View Pricing</Link>
        <span style={{ margin: '0 0.75rem', color: '#e5e7eb' }}>|</span>
        <Link href="#">Documentation</Link>
      </DemoSection>
    </>
  );
}

export function App() {
  const [inputLang, setInputLang] = useState('en');
  const [outputLang, setOutputLang] = useState('en');

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>React Translate Components</h1>
          <p className="subtitle">
            Make your React app accessible to anyone, anywhere. Translate your UI into 200+ languages instantly, right in the browser.
          </p>
        </div>
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Quick Start</h2>
        </div>

        <div className="demo-grid">
          <div className="demo-panel">
            <div className="demo-panel-header">1. Install</div>
            <div className="demo-panel-content">
              <CodeBlock>npm install react-translate-components</CodeBlock>
            </div>
          </div>
          <div className="demo-panel">
            <div className="demo-panel-header">2. Wrap your app</div>
            <div className="demo-panel-content">
              <CodeBlock>{`<TranslationProvider
  inputLanguage="en"
  outputLanguage="es"  // es: Spanish, fr: French, de: German,
                       // zh: Chinese, ar: Arabic, hi: Hindi,
                       // sw: Swahili, ja: Japanese, pt: Portuguese...
>
  <App />
</TranslationProvider>`}</CodeBlock>
            </div>
          </div>
        </div>

        <div className="demo-panel" style={{ marginTop: '1rem' }}>
          <div className="demo-panel-header">3. Use components</div>
          <div className="demo-panel-content">
            <CodeBlock>{`import { Text, Heading, Button } from 'react-translate-components';

function MyPage() {
  return (
    <div>
      <Heading level={1}>Welcome</Heading>
      <Text>This text translates automatically.</Text>
      <Button>Click Me</Button>
    </div>
  );
}`}</CodeBlock>
          </div>
        </div>

        <div className="how-it-works">
          <ul>
            <li>Write your app in one language. Users see it in theirs. Translation happens in their browser — no server, no API keys.</li>
            <li>Instead of maintaining translation files for every language, write your UI once. Components translate on-the-fly using a local AI model.</li>
            <li>Regular React components go in, translated UI comes out. No i18n configuration, no JSON files, no translation service bills.</li>
          </ul>
        </div>
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Live Demo</h2>
          <p>Select a language below. The text will translate live using an AI model running entirely on your device. First load downloads ~600MB, then it's cached.</p>
        </div>

        <TranslationProvider inputLanguage={inputLang} outputLanguage={outputLang}>
          <div className="language-bar">
            <label>
              Source
              <select value={inputLang} onChange={(e) => setInputLang(e.target.value)}>
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </label>
            <span style={{ color: '#9ca3af' }}>→</span>
            <label>
              Target
              <select value={outputLang} onChange={(e) => setOutputLang(e.target.value)}>
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </label>
            <ModelStatus />
          </div>

          <DemoContent />
        </TranslationProvider>
      </section>

      <footer>
        <div className="container">
          <p>
            Powered by{' '}
            <a href="https://huggingface.co/Xenova/nllb-200-distilled-600M" target="_blank" rel="noopener">
              Meta NLLB
            </a>
            {' '}via{' '}
            <a href="https://huggingface.co/docs/transformers.js" target="_blank" rel="noopener">
              Transformers.js
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
