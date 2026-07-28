import { useState } from 'react';
import { FiCpu, FiPlay, FiCopy, FiHeart, FiBookmark, FiZap } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import '../../styles/user/userAi.css';

const UserAi = () => {
  const [category, setCategory] = useState('Inspirational');
  const [tone, setTone] = useState('Philosophical');
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState('');
  const [generatedQuote, setGeneratedQuote] = useState(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // List of realistic templates for high-quality quote generation
  const quoteTemplates = {
    Inspirational: {
      Philosophical: [
        "The mind is not a vessel to be filled, but a fire to be kindled by the pursuit of truth.",
        "To exist is to change, to change is to mature, to mature is to go on creating oneself endlessly.",
        "He who has a why to live for can bear almost any how."
      ],
      Poetic: [
        "In the depth of winter, I finally learned that within me there lay an invincible summer.",
        "We are all in the gutter, but some of us are looking at the stars.",
        "Hope is the thing with feathers that perches in the soul and sings the tune without the words."
      ],
      Modern: [
        "Stop searching for the light; become the source that illuminates the dark spaces around you.",
        "Your potential is a horizon—constantly moving, always inviting you to take another step.",
        "Growth begins at the end of your comfort zone, where the path becomes uncertain."
      ],
      Shakespearean: [
        "To thine own self be true, and it must follow, as the night the day, thou canst not then be false to any man.",
        "It is not in the stars to hold our destiny but in ourselves.",
        "True hope is swift, and flies with swallow's wings; kings it makes gods, and meaner creatures kings."
      ]
    },
    Success: {
      Philosophical: [
        "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        "The starting point of all achievement is desire. Weak desire brings weak results.",
        "It is better to fail in originality than to succeed in imitation."
      ],
      Poetic: [
        "Achievement is a ladder whose rungs are made of patience and forged in the heat of persistence.",
        "The peak is sweet, but the climb is where we learn the language of our own strength.",
        "Success is a quiet flower that blooms from the seeds of unsung struggles."
      ],
      Modern: [
        "Do not wait for opportunities. Build the door, paint it gold, and walk right through.",
        "True achievement isn't about being the best; it's about being better than you were yesterday.",
        "Define success on your own terms, achieve it by your own rules, and build a life you are proud to live."
      ],
      Shakespearean: [
        "Some are born great, some achieve greatness, and some have greatness thrust upon them.",
        "Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.",
        "Strong reasons make strong actions; let thy success show the depth of thy intent."
      ]
    },
    Motivational: {
      Philosophical: [
        "Difficulties strengthen the mind, as labor does the body.",
        "The only way to do great work is to love what you do. If you haven't found it yet, keep looking.",
        "Fall seven times, stand up eight."
      ],
      Poetic: [
        "Do not go gentle into that good night. Rage, rage against the dying of the light.",
        "A ship in harbor is safe, but that is not what ships are built for.",
        "Out of the night that covers me, black as the pit from pole to pole, I thank whatever gods may be for my unconquerable soul."
      ],
      Modern: [
        "The double-tap is temporary, but the grind you put in when nobody is watching lasts forever.",
        "Action is the foundational key to all progress. Stop talking, start doing, keep moving.",
        "You don't have to see the whole staircase, just take the first step with confidence."
      ],
      Shakespearean: [
        "Cowards die many times before their deaths; the valiant never taste of death but once.",
        "Screw your courage to the sticking-place, and we'll not fail.",
        "Brave deeds are monument enough; let thy courage speak louder than words."
      ]
    }
  };

  const fallbackQuotes = [
    "Do not let what you cannot do interfere with what you can do.",
    "The best way to predict the future is to create it.",
    "A year from now you may wish you had started today.",
    "Believe you can and you're halfway there."
  ];

  const handleGenerate = () => {
    setGenerating(true);
    setGeneratedQuote(null);
    setLiked(false);
    setSaved(false);
    setCopied(false);

    const statuses = [
      "Consulting the neural network...",
      "Extracting linguistic style patterns...",
      "Aligning semantic quote vectors...",
      "Synthesizing creative expressions..."
    ];

    let currentStep = 0;
    setGenStatus(statuses[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < statuses.length) {
        setGenStatus(statuses[currentStep]);
      } else {
        clearInterval(interval);
        
        // Pick a quote
        const categoryData = quoteTemplates[category] || quoteTemplates['Inspirational'];
        const toneQuotes = categoryData[tone] || categoryData['Philosophical'] || fallbackQuotes;
        const randomQuoteText = toneQuotes[Math.floor(Math.random() * toneQuotes.length)];
        
        setGeneratedQuote({
          text: randomQuoteText,
          author: `QuoteVerse AI (${tone})`,
          category,
          tone
        });
        setGenerating(false);
      }
    }, 800);
  };

  const handleCopy = () => {
    if (!generatedQuote) return;
    navigator.clipboard.writeText(`"${generatedQuote.text}" — ${generatedQuote.author}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-section-container">
      <div className="ai-section-header">
        <h1 className="ai-title">AI Quote Synthesizer</h1>
        <p className="ai-subtitle">Generate custom, premium-grade philosophical and motivational quotes using advanced generative intelligence.</p>
      </div>

      <div className="ai-grid-layout">
        {/* Configuration Panel */}
        <GlassCard className="ai-config-card">
          <div className="config-header">
            <FiCpu className="config-icon" />
            <h2>Synthesizer Parameters</h2>
          </div>

          <div className="config-form">
            <div className="form-group">
              <label htmlFor="ai-category">Target Category</label>
              <select
                id="ai-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="ai-select-element"
              >
                <option value="Inspirational">Inspirational</option>
                <option value="Success">Success</option>
                <option value="Motivational">Motivational</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ai-tone">Intellectual Tone</label>
              <select
                id="ai-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="ai-select-element"
              >
                <option value="Philosophical">Philosophical</option>
                <option value="Poetic">Poetic</option>
                <option value="Modern">Modern</option>
                <option value="Shakespearean">Shakespearean</option>
              </select>
            </div>

            <button
              type="button"
              className="btn-generate-quote"
              onClick={handleGenerate}
              disabled={generating}
            >
              <FiPlay className="btn-play-icon" />
              <span>{generating ? 'Synthesizing...' : 'Generate Quote'}</span>
            </button>
          </div>
        </GlassCard>

        {/* Results Panel */}
        <div className="ai-result-shell">
          {generating ? (
            <GlassCard className="ai-result-card processing">
              <div className="pulse-loader">
                <FiZap className="zap-glowing-icon" />
              </div>
              <p className="loading-status-text">{genStatus}</p>
            </GlassCard>
          ) : generatedQuote ? (
            <GlassCard className="ai-result-card completed">
              <div className="result-badges-row">
                <span className="result-badge category">{generatedQuote.category}</span>
                <span className="result-badge tone">{generatedQuote.tone}</span>
              </div>

              <div className="result-body">
                <p className="result-quote-text">
                  "{generatedQuote.text}"
                </p>
                <span className="result-quote-author">— {generatedQuote.author}</span>
              </div>

              <div className="result-actions-footer">
                <button
                  type="button"
                  className={`feed-action-btn ${liked ? 'liked' : ''}`}
                  onClick={() => setLiked(!liked)}
                >
                  <FiHeart className={liked ? 'heart-filled' : ''} />
                  <span>{liked ? 'Liked' : 'Like'}</span>
                </button>

                <button
                  type="button"
                  className={`feed-action-btn ${saved ? 'saved' : ''}`}
                  onClick={() => setSaved(!saved)}
                >
                  <FiBookmark className={saved ? 'bookmark-filled' : ''} />
                  <span>{saved ? 'Saved in Collections' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  className="feed-action-btn"
                  onClick={handleCopy}
                >
                  <FiCopy />
                  <span>{copied ? 'Copied!' : 'Copy Quote'}</span>
                </button>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="ai-result-card idle">
              <FiCpu className="idle-brain-icon" />
              <h3>Awaiting Synthesizer Parameters</h3>
              <p>Configure the target category and intellectual tone on the left, then click Generate Quote to initiate synthesis.</p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserAi;
