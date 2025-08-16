// ========================================
// CONFIGURATION & DATA
// ========================================

const CONFIG = {
  STORAGE_KEYS: {
    PROGRESS: "garden-progress",
    ANSWERS: "garden-answers",
    HINTS_USED: "garden-hints-used",
    HINTS_SHOWN: "garden-hints-shown",
    PLAYER_NAMES: "garden-player-names",
    START_TIME: "garden-start-time",
    COMPLETION_TIME: "garden-completion-time"
  },
  CONFETTI_COUNT: 120,
  ANIMATION_DURATION: 1500,
  MAX_HINTS: 3,
  // Performance benchmarks (in minutes)
  PERFORMANCE_TIMES: {
    EXCELLENT: 8,  // Under 8 minutes is excellent
    GOOD: 15,      // Under 15 minutes is good
    AVERAGE: 25    // Under 25 minutes is average
  }
};

const GAME_DATA = {
  clues: [
    {
      type: "welcome",
      title: "🌳 Welcome, Explorer!",
      content: "The <b>Garden of Secrets</b> hides a treasure. Solve the riddles, uncover the mysteries, and the prize shall be yours...",
      action: { text: "Begin the Quest", handler: "nextClue" }
    },
    {
      type: "name-collection",
      title: "📝 Treasure Hunters Registration",
      content: "Before you begin your adventure, tell us who will be exploring the Garden of Secrets today:",
      instruction: "Enter the names of all treasure hunters (one per line):"
    },
    {
      type: "puzzle",
      key: "puzzle1",
      title: "💧 Riddle of the Flowing Water",
      content: "Seek the place where water begins its journey.",
      hint: "Upon the tap, a secret word awaits. Only with this word can the path continue…",
      answer: ["BONFIX", "bonfix", "Bonfix"],
      inputPlaceholder: "Type the word"
    },
    {
      type: "number-puzzle",
      key: "puzzle2",
      title: "🏢 The Apartment Mystery",
      content: "Beyond the garden's edge, where people live, numbers will show the way to your next clue.",
      hint: "Two sacred sequences await discovery... each bearing three digits of destiny..",
      answer: "103113",
      instruction: "Enter the numbers that guide your way:"
    },
    {
      type: "puzzle",
      key: "puzzle3",
      title: "📈 What Goes Up the Garden",
      content: "In the garden, a path that leads you high, step by step towards the sky.",
      answer: ["STAIRS", "stairs", "Stairs", "steps", "STEPS", "Steps", "trap"],
      inputPlaceholder: "your answer"
    },
    {
      type: "number-puzzle",
      key: "puzzle4",
      title: "🏠 The Tall Houses Mystery",
      content: "Tall houses for family to live, standing there for all to see?",
      hint: "Look around the garden's, count 'C' and 'D'",
      answer: ["11", "eleven", "ELEVEN", "Eleven"],
      instruction: "what is the key?"
    },
    {
      type: "puzzle",
      key: "puzzle5",
      title: "The Picnic Spot",
      content: "Where friends gather, side by side, for snacks and stories, far and wide?",
      answer: ["bench", "BENCH", "Bench", "benches", "BENCHES", "Benches", "2", "two", "TWO", "Two"],
      inputPlaceholder: "your answer"
    },
    {
      type: "final",
      title: "🏆 Adventure 🏆",
      content: "Through wit, courage, and a curious heart, you've solved the mysteries <b>Garden of Secrets</b>. The greatest treasure was not hidden in any secret place...",
      treasureReveal: "The true treasure of the Garden of Secrets is YOU! 💎✨",
      closing: "🌿 The most precious treasures are the adventures we share and the memories we create together! 🌿"
    },
    {
      type: "statistics",
      title: "📊 Adventure Statistics",
      content: "Your journey through the Garden of Secrets has been recorded! Here's how you performed on this treasure hunting adventure."
    }
  ]
};

// ========================================
// GAME STATE MANAGEMENT
// ========================================

class GameState {
  constructor() {
    this.currentClue = parseInt(localStorage.getItem(CONFIG.STORAGE_KEYS.PROGRESS)) || 0;
    this.savedAnswers = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.ANSWERS) || "{}");
    this.hintsUsed = parseInt(localStorage.getItem(CONFIG.STORAGE_KEYS.HINTS_USED)) || 0;
    this.hintsShown = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.HINTS_SHOWN) || "{}");
    this.playerNames = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.PLAYER_NAMES) || "[]");
    this.startTime = localStorage.getItem(CONFIG.STORAGE_KEYS.START_TIME);
    this.completionTime = localStorage.getItem(CONFIG.STORAGE_KEYS.COMPLETION_TIME);
    this.app = document.getElementById("app");
  }

  saveProgress() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.PROGRESS, this.currentClue);
  }

  saveAnswer(key, value) {
    this.savedAnswers[key] = value;
    localStorage.setItem(CONFIG.STORAGE_KEYS.ANSWERS, JSON.stringify(this.savedAnswers));
  }

  savePlayerNames(names) {
    this.playerNames = names;
    localStorage.setItem(CONFIG.STORAGE_KEYS.PLAYER_NAMES, JSON.stringify(names));
  }

  getPlayerNames() {
    return this.playerNames;
  }

  useHint(puzzleKey) {
    if (this.hintsUsed < CONFIG.MAX_HINTS) {
      this.hintsUsed++;
      this.hintsShown[puzzleKey] = true;
      localStorage.setItem(CONFIG.STORAGE_KEYS.HINTS_USED, this.hintsUsed);
      localStorage.setItem(CONFIG.STORAGE_KEYS.HINTS_SHOWN, JSON.stringify(this.hintsShown));
      return true;
    }
    return false;
  }

  isHintShown(puzzleKey) {
    return this.hintsShown[puzzleKey] === true;
  }

  getHintsRemaining() {
    return CONFIG.MAX_HINTS - this.hintsUsed;
  }

  canUseHint() {
    return this.hintsUsed < CONFIG.MAX_HINTS;
  }

  reset() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PROGRESS);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.ANSWERS);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.HINTS_USED);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.HINTS_SHOWN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PLAYER_NAMES);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.START_TIME);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.COMPLETION_TIME);
    this.currentClue = 0;
    this.savedAnswers = {};
    this.hintsUsed = 0;
    this.hintsShown = {};
    this.playerNames = [];
    this.startTime = null;
    this.completionTime = null;
  }

  getCurrentClue() {
    return GAME_DATA.clues[this.currentClue];
  }

  canGoBack() {
    const currentClue = this.getCurrentClue();
    // Prevent going back from statistics screen
    if (currentClue && currentClue.type === "statistics") {
      return false;
    }
    return this.currentClue > 0;
  }

  canGoForward() {
    return this.currentClue < GAME_DATA.clues.length - 1;
  }

  nextClue() {
    if (this.canGoForward()) {
      this.currentClue++;
      this.saveProgress();
    }
  }

  prevClue() {
    if (this.canGoBack()) {
      this.currentClue--;
      this.saveProgress();
    }
  }

  // Timer methods
  startTimer() {
    if (!this.startTime) {
      this.startTime = new Date().toISOString();
      localStorage.setItem(CONFIG.STORAGE_KEYS.START_TIME, this.startTime);
    }
  }

  completeGame() {
    if (this.startTime && !this.completionTime) {
      this.completionTime = new Date().toISOString();
      localStorage.setItem(CONFIG.STORAGE_KEYS.COMPLETION_TIME, this.completionTime);
    }
  }

  getGameDuration() {
    if (!this.startTime) return null;
    
    const endTime = this.completionTime ? new Date(this.completionTime) : new Date();
    const startTime = new Date(this.startTime);
    const durationMs = endTime - startTime;
    const durationMinutes = Math.round(durationMs / (1000 * 60));
    
    return {
      minutes: durationMinutes,
      formatted: this.formatDuration(durationMs)
    };
  }

  formatDuration(durationMs) {
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((durationMs % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  getPerformanceRating() {
    const duration = this.getGameDuration();
    if (!duration) return null;

    const minutes = duration.minutes;
    
    if (minutes <= CONFIG.PERFORMANCE_TIMES.EXCELLENT) {
      return {
        level: "🏆 EXCELLENT",
        message: "Lightning fast! You're a true treasure hunting master!",
        color: "#FFD700"
      };
    } else if (minutes <= CONFIG.PERFORMANCE_TIMES.GOOD) {
      return {
        level: "🥈 GOOD",
        message: "Well done! You solved the mysteries efficiently!",
        color: "#C0C0C0"
      };
    } else if (minutes <= CONFIG.PERFORMANCE_TIMES.AVERAGE) {
      return {
        level: "🥉 AVERAGE",
        message: "Great job! You took your time to solve everything carefully!",
        color: "#CD7F32"
      };
    } else {
      return {
        level: "🌟 EXPLORER",
        message: "Excellent! You thoroughly explored every clue and mystery!",
        color: "#9370DB"
      };
    }
  }
}

// ========================================
// UI RENDERING COMPONENTS
// ========================================

class UIRenderer {
  static createProgressBar(current, total, gameState) {
    let timerDisplay = '';
    
    // Show timer during puzzles (not on welcome or final screen)
    if (gameState && gameState.startTime && current > 0 && current < total - 1) {
      const duration = gameState.getGameDuration();
      if (duration) {
        timerDisplay = ` | ⏱️ ${duration.formatted}`;
      }
    }
    
    return `<p><i>Step ${current + 1} of ${total}${timerDisplay}</i></p>`;
  }

  static createBackButton() {
    return `
      <button onclick="game.goBack()" class="back-button">
        ⬅ Back
      </button>
    `;
  }

  static createWelcomeScreen(clue) {
    return `
      <h1>${clue.title}</h1>
      <p>${clue.content}</p>
      <button onclick="game.goForward()">${clue.action.text}</button>
    `;
  }

  static createNameCollection(clue) {
    return `
      <h2>${clue.title}</h2>
      <p>${clue.content}</p>
      <p style="font-style: italic; margin-bottom: 1rem;">${clue.instruction}</p>
      <textarea id="player-names" rows="4" placeholder="Enter names, one per line...&#10;Example:&#10;Alice&#10;Bob&#10;Charlie" style="width: 100%; padding: 0.5rem; font-size: 1rem; border-radius: 0.5rem; border: 1px solid #aaa; margin-bottom: 1rem;"></textarea>
      <br/>
      <button onclick="game.saveNames()">Continue to Adventure</button>
      <div id="name-error" style="color: red; margin-top: 0.5rem; display: none;"></div>
    `;
  }

  static createTextPuzzle(clue, hintsRemaining, canUseHint, isHintShown) {
    let hintSection = '';
    
    // Only show hint functionality if the puzzle has a hint
    if (clue.hint) {
      let hintButtonContent, hintButtonDisabled = '';
      
      if (isHintShown) {
        hintButtonContent = "✅ Hint revealed";
        hintButtonDisabled = ' disabled';
      } else if (canUseHint) {
        hintButtonContent = `💡 Need a hint? (${hintsRemaining} left)`;
      } else {
        hintButtonContent = `💡 No more hints available`;
        hintButtonDisabled = ' disabled';
      }
      
      const hintVisibility = isHintShown ? '' : ' class="hidden"';
      
      hintSection = `
        <div style="text-align:center; margin: 1rem 0;">
          <button onclick="game.toggleHint()" id="hint-button" class="hint-button"${hintButtonDisabled}>
            ${hintButtonContent}
          </button>
        </div>
        <p id="hint-text" style="text-align:center; font-style: italic; color: #666; margin-bottom: 1rem;"${hintVisibility}>
          ${clue.hint}
        </p>
      `;
    }
    
    return `
      <h2>${clue.title}</h2>
      <p>${clue.content}</p>
      ${hintSection}
      <input id="answer" type="text" placeholder="${clue.inputPlaceholder}" />
      <br/>
      <button onclick="game.submitTextAnswer('${clue.key}')">Submit</button>
      <div id="text-success-message" class="success-message hidden"></div>
    `;
  }

  static createNumberPuzzle(clue, hintsRemaining, canUseHint, isHintShown) {
    let hintButtonContent, hintButtonDisabled = '';
    
    if (isHintShown) {
      hintButtonContent = "✅ Hint revealed";
      hintButtonDisabled = ' disabled';
    } else if (canUseHint) {
      hintButtonContent = `💡 Need a hint? (${hintsRemaining} left)`;
    } else {
      hintButtonContent = `💡 No more hints available`;
      hintButtonDisabled = ' disabled';
    }
    
    const hintVisibility = isHintShown ? '' : ' class="hidden"';
    const hintSection = clue.hint ? `
      <div style="text-align:center; margin: 1rem 0;">
        <button onclick="game.toggleHint()" id="hint-button" class="hint-button"${hintButtonDisabled}>
          ${hintButtonContent}
        </button>
      </div>
      <p id="hint-text" style="text-align:center; font-style: italic; color: #666;"${hintVisibility}>
        ${clue.hint}
      </p>
    ` : '';
    
    // Check if this is the apartment mystery (6-digit format) or simple number
    if (clue.answer === "103113") {
      // Original 6-digit apartment mystery format
      return `
        <h2 style="text-align:center;">${clue.title}</h2>
        <p style="text-align:center;">${clue.content}</p>
        ${hintSection}
        <p style="text-align:center;">${clue.instruction}</p>
        <div class="number-input-container">
          <div class="number-group">
            <input type="number" id="n1" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(1)">
            <input type="number" id="n2" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(2)">
            <input type="number" id="n3" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(3)">
          </div>
          <span class="number-separator">-</span>
          <div class="number-group">
            <input type="number" id="n4" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(4)">
            <input type="number" id="n5" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(5)">
            <input type="number" id="n6" min="0" max="9" maxlength="1" class="number-input" oninput="game.handleNumberInput(6)">
          </div>
        </div>
        <div id="unlock-message" class="unlock-message hidden"></div>
      `;
    } else {
      // Simple number input for other puzzles
      return `
        <h2 style="text-align:center;">${clue.title}</h2>
        <p style="text-align:center;">${clue.content}</p>
        ${hintSection}
        <p style="text-align:center;">${clue.instruction}</p>
        <div style="text-align:center; margin: 1rem 0;">
          <input type="number" id="number-answer" min="0" style="padding: 0.6rem; font-size: 1.2rem; border-radius: 0.5rem; border: 1px solid #aaa; text-align: center; width: 100px;" placeholder="Enter number" />
          <br/><br/>
          <button onclick="game.submitNumberAnswer('${clue.key}')">Submit</button>
        </div>
        <div id="number-success-message" class="success-message hidden"></div>
      `;
    }
  }

  static createFinalScreen(clue, playerNames, gameStats) {
    const namesDisplay = playerNames.length > 0 
      ? `<p class="player-names">🎖️ <strong>Congratulations to our brave explorers:</strong><br>${playerNames.map(name => `<span class="player-name">${name.trim()}</span>`).join(', ')}</p>`
      : '';
    
    return `
      <div class="certificate">
        <div class="decorative-flower top-left">🌻</div>
        <div class="decorative-flower top-right">🌻</div>
        
        <h1 class="certificate-title">${clue.title}</h1>
        <p class="certificate-content">${clue.content}</p>
        
        <div style="background: linear-gradient(45deg, #ffd700, #ffed4e); padding: 1.5rem; margin: 1.5rem 0; border-radius: 1rem; border: 3px solid #ffa500; box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);">
          <h2 style="margin: 0; color: #8b4513; font-size: 1.8rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.1);">
            🎉 TREASURE!! 🎉
          </h2>
          <p style="margin: 0.5rem 0 0 0; color: #8b4513; font-size: 1.3rem; font-weight: bold; text-shadow: 1px 1px 2px rgba(0,0,0,0.1);">
            ${clue.treasureReveal}
          </p>
        </div>
        
        ${namesDisplay}
        
        <p class="certificate-closing">${clue.closing}</p>
        
        <div style="text-align: center; margin: 2rem 0;">
          <button onclick="game.goForward()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 1rem 2rem; border-radius: 2rem; font-size: 1.1rem; font-weight: bold; cursor: pointer; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            📊 View Statistics ➡
          </button>
        </div>
      </div>
    `;
  }

  static createStatisticsScreen(clue, playerNames, gameStats) {
    const namesDisplay = playerNames.length > 0 
      ? `<div style="text-align: center; margin: 1.5rem 0;">
          <h3 style="color: #2c3e50; margin-bottom: 0.8rem;">🎖️ Our Brave Explorers 🎖️</h3>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center;">
            ${playerNames.map(name => `<span style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 0.4rem 0.8rem; border-radius: 1rem; font-weight: bold; box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);">${name.trim()}</span>`).join('')}
          </div>
        </div>`
      : '';

    if (!gameStats || !gameStats.duration || !gameStats.performance) {
      return `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 2rem; color: white;">
          <div style="max-width: 800px; margin: 0 auto; text-align: center;">
            <h1 style="font-size: 2.5rem; margin-bottom: 1rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
              📊 ${clue.title} 📊
            </h1>
            <p style="font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9;">${clue.content}</p>
            ${namesDisplay}
            <p style="font-size: 1.1rem; margin: 2rem 0;">Statistics are not available for this session.</p>
            <button onclick="game.reset()" style="background: white; color: #667eea; border: none; padding: 1rem 2rem; border-radius: 2rem; font-size: 1.1rem; font-weight: bold; cursor: pointer; margin: 1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.2); transition: transform 0.2s;">
              🔄 Start New Adventure
            </button>
          </div>
        </div>
      `;
    }

    const efficiency = gameStats.hintsUsed === 0 ? 100 : Math.max(0, Math.round(100 - (gameStats.hintsUsed / CONFIG.MAX_HINTS) * 30));
    
    return `
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 2rem; color: white;">
        <div style="max-width: 900px; margin: 0 auto;">
          <h1 style="font-size: 2.5rem; text-align: center; margin-bottom: 1rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
            📊 ${clue.title} 📊
          </h1>
          <p style="font-size: 1.2rem; text-align: center; margin-bottom: 2rem; opacity: 0.9;">${clue.content}</p>
          
          ${namesDisplay}
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin: 2rem 0;">
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 1rem; padding: 1.5rem; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
              <div style="font-size: 3rem; margin-bottom: 0.5rem;">⏱️</div>
              <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Completion Time</h3>
              <p style="margin: 0; font-size: 1.5rem; font-weight: bold; color: #FFD700;">${gameStats.duration.formatted}</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 1rem; padding: 1.5rem; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
              <div style="font-size: 3rem; margin-bottom: 0.5rem;">${gameStats.performance.level.split(' ')[0]}</div>
              <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Performance Rating</h3>
              <p style="margin: 0; font-size: 1.3rem; font-weight: bold;" data-color="${gameStats.performance.color}">${gameStats.performance.level.split(' ').slice(1).join(' ') || gameStats.performance.level}</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 1rem; padding: 1.5rem; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
              <div style="font-size: 3rem; margin-bottom: 0.5rem;">💡</div>
              <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Hints Used</h3>
              <p style="margin: 0; font-size: 1.5rem; font-weight: bold; color: #FF6B9D;">${gameStats.hintsUsed} / ${CONFIG.MAX_HINTS}</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 1rem; padding: 1.5rem; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
              <div style="font-size: 3rem; margin-bottom: 0.5rem;">⚡</div>
              <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Efficiency Score</h3>
              <p style="margin: 0; font-size: 1.5rem; font-weight: bold; color: #00D4AA;">${efficiency}%</p>
            </div>
          </div>
          
          <div style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border-radius: 1rem; padding: 2rem; margin: 2rem 0; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
            <h3 style="margin: 0 0 1rem 0; font-size: 1.4rem;">🎯 Performance Analysis</h3>
            <p style="margin: 0 0 1rem 0; font-size: 1.1rem; opacity: 0.9;">${gameStats.performance.message}</p>
            
            <div style="background: rgba(255,255,255,0.1); border-radius: 0.8rem; padding: 1rem; margin: 1rem 0; font-size: 0.9rem; opacity: 0.8;">
              <strong>📈 Performance Benchmarks:</strong><br>
              🏆 Excellent: Under ${CONFIG.PERFORMANCE_TIMES.EXCELLENT} minutes | 
              🥈 Good: Under ${CONFIG.PERFORMANCE_TIMES.GOOD} minutes | 
              🥉 Average: Under ${CONFIG.PERFORMANCE_TIMES.AVERAGE} minutes | 
              🌟 Explorer: Take your time and enjoy!
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 2rem;">
            <button onclick="game.reset()" style="background: linear-gradient(135deg, #FF6B9D, #C44569); color: white; border: none; padding: 1rem 2rem; border-radius: 2rem; font-size: 1.1rem; font-weight: bold; cursor: pointer; margin: 1rem; box-shadow: 0 4px 15px rgba(196, 69, 105, 0.4); transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
              🔄 Start New Adventure
            </button>
          </div>
        </div>
      </div>
    `;
  }

  static createSuccessOverlay() {
    return `
      <div style="text-align:center; padding: 2rem;">
        <h2>🎉 Bravo, Explorer! 🎉</h2>
        <p>You've unlocked the next part of the adventure!</p>
        <button onclick="game.goForward()" class="success-button">
          Continue ➡
        </button>
      </div>
    `;
  }
}

// ========================================
// CONFETTI EFFECTS SYSTEM
// ========================================

class ConfettiSystem {
  constructor() {
    this.canvas = document.getElementById("confetti-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.particles = [];
    this.isActive = false;
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  launch() {
    this.particles = [];
    for (let i = 0; i < CONFIG.CONFETTI_COUNT; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height - this.canvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * 50,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        tilt: Math.random() * 10 - 10,
        tiltAngleIncremental: Math.random() * 0.07 + 0.05,
        tiltAngle: 0
      });
    }
    this.isActive = true;
    this.animate();
  }

  animate() {
    if (!this.isActive) return;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach(particle => {
      this.ctx.beginPath();
      this.ctx.lineWidth = particle.r;
      this.ctx.strokeStyle = particle.color;
      this.ctx.moveTo(particle.x + particle.tilt + particle.r / 2, particle.y);
      this.ctx.lineTo(particle.x + particle.tilt, particle.y + particle.tilt + particle.r / 2);
      this.ctx.stroke();
    });
    
    this.updateParticles();
    requestAnimationFrame(() => this.animate());
  }

  updateParticles() {
    this.particles.forEach(particle => {
      particle.tiltAngle += particle.tiltAngleIncremental;
      particle.y += (Math.cos(particle.d) + 3 + particle.r / 2) / 2;
      particle.tilt = Math.sin(particle.tiltAngle) * 15;

      if (particle.y > this.canvas.height) {
        particle.x = Math.random() * this.canvas.width;
        particle.y = -10;
      }
    });
  }

  stop() {
    this.isActive = false;
  }
}

// ========================================
// MAIN GAME CONTROLLER
// ========================================

class Game {
  constructor() {
    this.state = new GameState();
    this.confetti = new ConfettiSystem();
    this.render();
  }

  render() {
    const clue = this.state.getCurrentClue();
    const progress = UIRenderer.createProgressBar(this.state.currentClue, GAME_DATA.clues.length, this.state);
    const backButton = this.state.canGoBack() ? UIRenderer.createBackButton() : "";
    
    let content = "";
    
    switch (clue.type) {
      case "welcome":
        content = UIRenderer.createWelcomeScreen(clue);
        break;
      case "name-collection":
        content = UIRenderer.createNameCollection(clue);
        break;
      case "puzzle":
        content = UIRenderer.createTextPuzzle(clue, this.state.getHintsRemaining(), this.state.canUseHint(), this.state.isHintShown(clue.key));
        break;
      case "number-puzzle":
        content = UIRenderer.createNumberPuzzle(clue, this.state.getHintsRemaining(), this.state.canUseHint(), this.state.isHintShown(clue.key));
        break;
      case "final":
        // Complete the game timer and gather statistics
        this.state.completeGame();
        const gameStats = {
          duration: this.state.getGameDuration(),
          performance: this.state.getPerformanceRating(),
          hintsUsed: this.state.hintsUsed
        };
        content = UIRenderer.createFinalScreen(clue, this.state.getPlayerNames(), gameStats);
        break;
      case "statistics":
        const statsData = {
          duration: this.state.getGameDuration(),
          performance: this.state.getPerformanceRating(),
          hintsUsed: this.state.hintsUsed
        };
        content = UIRenderer.createStatisticsScreen(clue, this.state.getPlayerNames(), statsData);
        break;
    }

    // For statistics screen, don't show progress or back button
    if (clue.type === "statistics") {
      this.state.app.innerHTML = content;
    } else {
      this.state.app.innerHTML = `
        <div>
          ${progress}
          ${content}
          ${backButton}
        </div>
      `;
    }

    // Restore saved inputs
    this.restoreInputs(clue);
  }

  restoreInputs(clue) {
    if (clue.type === "name-collection") {
      const textarea = document.getElementById("player-names");
      if (textarea && this.state.getPlayerNames().length > 0) {
        textarea.value = this.state.getPlayerNames().join('\n');
      }
    }
    
    if (clue.type === "puzzle" && this.state.savedAnswers[clue.key]) {
      const input = document.getElementById("answer");
      if (input) {
        input.value = this.state.savedAnswers[clue.key];
        
        // Check if this was a correct answer and lock the input
        const answers = Array.isArray(clue.answer) ? clue.answer : [clue.answer];
        const isCorrect = answers.some(answer => this.state.savedAnswers[clue.key].toLowerCase() === answer.toLowerCase());
        
        if (isCorrect) {
          this.lockTextInput();
          this.showTextPuzzleSuccessMessage();
        }
      }
    }
    
    if (clue.type === "number-puzzle" && this.state.savedAnswers[clue.key]) {
      // Check if this is the apartment mystery (6-digit format)
      if (clue.answer === "103113") {
        this.restoreNumberInputs(this.state.savedAnswers[clue.key]);
        
        // Check if this was the correct answer and lock the inputs
        if (this.state.savedAnswers[clue.key] === "103-113") {
          this.lockNumberInputs();
          this.showNumberPuzzleUnlocked();
        }
      } else {
        // Simple number input for other puzzles
        const input = document.getElementById("number-answer");
        if (input) {
          input.value = this.state.savedAnswers[clue.key];
          
          // Check if this was a correct answer and lock the input
          const answers = Array.isArray(clue.answer) ? clue.answer : [clue.answer];
          const isCorrect = answers.some(answer => this.state.savedAnswers[clue.key].toLowerCase() === answer.toLowerCase());
          
          if (isCorrect) {
            this.lockNumberInput();
            this.showNumberPuzzleSuccessMessage();
          }
        }
      }
    }
  }

  restoreNumberInputs(savedValue) {
    const parts = savedValue.split('-');
    if (parts.length !== 2) return;

    const [leftGroup, rightGroup] = parts;
    
    // Restore left group (103)
    Array.from({length: 3}, (_, i) => {
      const input = document.getElementById(`n${i+1}`);
      if (input && leftGroup[i]) {
        input.value = leftGroup[i];
      }
    });

    // Restore right group (113)
    Array.from({length: 3}, (_, i) => {
      const input = document.getElementById(`n${i+4}`);
      if (input && rightGroup[i]) {
        input.value = rightGroup[i];
      }
    });
  }

  goForward() {
    // Start timer when moving from welcome to name collection (beginning of adventure)
    const currentClue = this.state.getCurrentClue();
    if (currentClue && currentClue.type === "welcome") {
      this.state.startTimer();
    }
    
    this.state.nextClue();
    this.render();
  }

  goBack() {
    this.state.prevClue();
    this.render();
  }

  saveNames() {
    const textarea = document.getElementById("player-names");
    const errorDiv = document.getElementById("name-error");
    
    if (!textarea) return;
    
    const names = textarea.value
      .split('\n')
      .map(name => name.trim())
      .filter(name => name.length > 0);
    
    if (names.length === 0) {
      errorDiv.textContent = "Please enter at least one name to continue.";
      errorDiv.style.display = "block";
      return;
    }
    
    this.state.savePlayerNames(names);
    // Start the game timer when players begin their adventure
    this.state.startTimer();
    this.goForward();
  }

  checkTextAnswer(correctAnswers, key) {
    const input = document.getElementById("answer");
    const submitButton = document.querySelector('button[onclick*="submitTextAnswer"]');
    
    if (!input || input.disabled) return;

    const userAnswer = input.value.trim();

    // Handle both single answer (string) and multiple answers (array)
    const answers = Array.isArray(correctAnswers) ? correctAnswers : [correctAnswers];
    const isCorrect = answers.some(answer => userAnswer.toLowerCase() === answer.toLowerCase());

    if (isCorrect) {
      // Only save correct answers
      this.state.saveAnswer(key, userAnswer);
      this.showTextPuzzleSuccess();
    } else {
      this.showError("❌ Wrong answer, brave explorer. Try again!");
      // Clear the input to allow new attempts
      input.value = "";
      input.focus();
      // Re-enable the submit button in case it was disabled
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
        submitButton.style.cursor = "pointer";
      }
    }
  }

  submitTextAnswer(key) {
    const currentClue = this.state.getCurrentClue();
    this.checkTextAnswer(currentClue.answer, key);
  }

  checkNumberAnswer(correctAnswers, key) {
    const input = document.getElementById("number-answer");
    const submitButton = document.querySelector('button[onclick*="submitNumberAnswer"]');
    
    if (!input || input.disabled) return;

    const userAnswer = input.value.trim();

    // Handle both single answer (string) and multiple answers (array)
    const answers = Array.isArray(correctAnswers) ? correctAnswers : [correctAnswers];
    const isCorrect = answers.some(answer => userAnswer.toLowerCase() === answer.toLowerCase());

    if (isCorrect) {
      // Only save correct answers
      this.state.saveAnswer(key, userAnswer);
      this.showNumberPuzzleSuccess();
    } else {
      this.showError("❌ Wrong number, brave explorer. Try again!");
      // Clear the input to allow new attempts
      input.value = "";
      input.focus();
      // Re-enable the submit button in case it was disabled
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
        submitButton.style.cursor = "pointer";
      }
    }
  }

  submitNumberAnswer(key) {
    const currentClue = this.state.getCurrentClue();
    this.checkNumberAnswer(currentClue.answer, key);
  }

  showTextPuzzleSuccess() {
    // Lock the input
    this.lockTextInput();

    // Show success message with continue button
    this.showTextPuzzleSuccessMessage();

    // Launch confetti
    this.confetti.launch();
    setTimeout(() => this.confetti.stop(), CONFIG.ANIMATION_DURATION);
  }

  showTextPuzzleSuccessMessage() {
    const successMessage = document.getElementById("text-success-message");
    if (successMessage) {
      successMessage.innerHTML = `
        <div class="success-animation">
          ✅ <strong>Correct!</strong> ✅
          <br>
          <span>Well done, explorer! The path is now open.</span>
          <br>
          <button onclick="game.goForward()" class="continue-button">
            Continue ➡
          </button>
        </div>
      `;
      successMessage.classList.remove("hidden");
    }
  }

  lockTextInput() {
    const input = document.getElementById("answer");
    const submitButton = document.querySelector('button[onclick*="submitTextAnswer"]');
    
    if (input) {
      input.disabled = true;
      input.classList.add("correct");
    }
    
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.style.opacity = "0.5";
      submitButton.style.cursor = "not-allowed";
    }
  }

  toggleHint() {
    const hintText = document.getElementById("hint-text");
    const hintButton = document.getElementById("hint-button");
    const currentClue = this.state.getCurrentClue();
    
    if (!hintText || !hintButton || !currentClue.key) return;
    
    // If hint is already shown for this puzzle, do nothing (button should be disabled)
    if (this.state.isHintShown(currentClue.key)) {
      return;
    }
    
    // Check if we can use a hint
    if (!this.state.canUseHint()) {
      alert(`❌ No more hints available! You've used all ${CONFIG.MAX_HINTS} hints.`);
      return;
    }
    
    // Use a hint - this will permanently show the hint for this puzzle
    this.state.useHint(currentClue.key);
    
    // Show the hint and disable the button
    hintText.classList.remove("hidden");
    hintButton.textContent = "✅ Hint revealed";
    hintButton.disabled = true;
    hintButton.style.opacity = "0.6";
  }

  handleNumberInput(position) {
    const input = document.getElementById(`n${position}`);
    if (!input || input.disabled) return;

    // Add visual feedback
    input.classList.add("glow");
    setTimeout(() => input.classList.remove("glow"), 400);

    // Auto-focus next input
    if (input.value.length >= 1 && position < 6) {
      const nextInput = document.getElementById(`n${position + 1}`);
      if (nextInput && !nextInput.disabled) nextInput.focus();
    }

    // Save progress and check answer
    this.saveNumberPuzzleInput();
    this.checkNumberSequence();
  }

  saveNumberPuzzleInput() {
    const values = Array.from({length: 6}, (_, i) => {
      const input = document.getElementById(`n${i+1}`);
      return input ? input.value : "";
    });

    // Save even if incomplete - format as XXX-XXX
    const leftGroup = values.slice(0, 3).join('');
    const rightGroup = values.slice(3).join('');
    const formattedValue = `${leftGroup}-${rightGroup}`;
    
    this.state.saveAnswer('puzzle2', formattedValue);
  }

  checkNumberSequence() {
    const values = Array.from({length: 6}, (_, i) => {
      const input = document.getElementById(`n${i+1}`);
      return input ? input.value : "";
    });

    // Wait until all fields are filled
    if (values.includes("")) return;

    const userInput = values.join('');
    const correctAnswer = "103113";

    if (userInput === correctAnswer) {
      // Save the correct answer in the proper format
      this.state.saveAnswer('puzzle2', '103-113');
      this.showNumberPuzzleSuccess();
    } else {
      this.showNumberInputError();
    }
  }

  showNumberPuzzleSuccess() {
    const currentClue = this.state.getCurrentClue();
    
    if (currentClue.answer === "103113") {
      // Apartment mystery uses different success display
      this.lockNumberInputs();
      this.showNumberPuzzleUnlocked();
    } else {
      // Other number puzzles use standard success display
      this.lockNumberInput();
      this.showNumberPuzzleSuccessMessage();
    }

    // Launch confetti for both
    this.confetti.launch();
    setTimeout(() => this.confetti.stop(), CONFIG.ANIMATION_DURATION);
  }

  showNumberPuzzleSuccessMessage() {
    const successMessage = document.getElementById("number-success-message");
    if (successMessage) {
      successMessage.innerHTML = `
        <div class="success-animation">
          ✅ <strong>Correct!</strong> ✅
          <br>
          <span>Excellent counting, explorer! The path continues...</span>
          <br>
          <button onclick="game.goForward()" class="continue-button">
            Continue ➡
          </button>
        </div>
      `;
      successMessage.classList.remove("hidden");
    }
  }

  lockNumberInput() {
    const input = document.getElementById("number-answer");
    const submitButton = document.querySelector('button[onclick*="submitNumberAnswer"]');
    
    if (input) {
      input.disabled = true;
      input.classList.add("correct");
    }
    
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.style.opacity = "0.5";
      submitButton.style.cursor = "not-allowed";
    }
  }

  showNumberPuzzleUnlocked() {
    const unlockMessage = document.getElementById("unlock-message");
    if (unlockMessage) {
      unlockMessage.innerHTML = `
        <div class="unlock-animation">
          🔓 <strong>Sequence Unlocked!</strong> 🔓
          <br>
          <span>The garden path opens before you...</span>
          <br>
          <button onclick="game.goForward()" class="continue-button">
            Continue ➡
          </button>
        </div>
      `;
      unlockMessage.classList.remove("hidden");
    }
  }

  lockNumberInputs() {
    // Disable inputs to show they're locked in
    Array.from({length: 6}, (_, i) => {
      const input = document.getElementById(`n${i+1}`);
      if (input) {
        input.disabled = true;
        input.classList.add("correct");
      }
    });
  }

  showSuccess() {
    this.confetti.launch();
    this.state.app.innerHTML = UIRenderer.createSuccessOverlay();
    setTimeout(() => this.confetti.stop(), CONFIG.ANIMATION_DURATION);
  }

  showError(message) {
    // Create a temporary error message that appears and fades out
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
      <div style="
        background: #ffebee; 
        color: #c62828; 
        padding: 1rem; 
        border-radius: 0.5rem; 
        border: 1px solid #ef5350; 
        margin: 1rem 0; 
        text-align: center;
        animation: shake 0.5s ease-in-out;
      ">
        ${message}
      </div>
    `;
    
    // Find the app container and add the error message
    const app = document.getElementById('app');
    if (app) {
      app.appendChild(errorDiv);
      
      // Remove the error message after 3 seconds
      setTimeout(() => {
        if (errorDiv.parentNode) {
          errorDiv.parentNode.removeChild(errorDiv);
        }
      }, 3000);
    }
    
    // Also show alert as backup
    alert(message);
  }

  showNumberInputError() {
    // Add shake animation to all number inputs
    Array.from({length: 6}, (_, i) => {
      const input = document.getElementById(`n${i+1}`);
      if (input) {
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
      }
    });
  }

  reset() {
    this.state.reset();
    this.confetti.stop();
    this.render();
  }
}

// ========================================
// GLOBAL FUNCTIONS (for HTML onclick handlers)
// ========================================

let game;

// Legacy function names for backward compatibility with inline handlers
function nextClue() { game.goForward(); }
function prevClue() { game.goBack(); }
function checkAnswer(correct, key) { game.checkTextAnswer(correct, key); }
function moveNext(position) { game.handleNumberInput(position); }
function resetGame() { game.reset(); }

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  game = new Game();
});

// Fallback initialization if DOM is already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (!game) game = new Game();
  });
} else {
  game = new Game();
}