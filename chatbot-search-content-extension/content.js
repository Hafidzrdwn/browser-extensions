class AIChatSearch {
  constructor() {
    this.overlay = null;
    this.input = null;
    this.clearInputBtn = null; 
    this.countDisplay = null;
    this.results = [];
    this.currentIndex = -1;
    this.isVisible = false;

    this.selectors = {
      'chatgpt.com': '.markdown, .text-message', 
      'gemini.google.com': '.message-content, message-content', 
      'claude.ai': '.font-claude-message'
    };
    
    this.init();
  }

  init() {
    this.createUI();
    this.setupListeners();
    console.log("AI Chat Searcher Updated: Ready to Reset!");
  }

  createUI() {
    const div = document.createElement('div');
    div.id = 'ai-search-overlay';
    div.innerHTML = `
      <div class="input-wrapper">
        <input type="text" id="ai-search-input" placeholder="Cari di chat..." autocomplete="off">
        <button id="btn-clear-input" title="Clear search">×</button>
      </div>
      <div class="search-controls">
        <span class="result-count">0 found</span>
        <div class="nav-buttons">
          <button id="btn-prev">▲</button>
          <button id="btn-next">▼</button>
          <button id="btn-close">X</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);

    this.overlay = div;
    this.input = div.querySelector('#ai-search-input');
    this.clearInputBtn = div.querySelector('#btn-clear-input');
    this.countDisplay = div.querySelector('.result-count');

    div.querySelector('#btn-next').onclick = () => this.navigate(1);
    div.querySelector('#btn-prev').onclick = () => this.navigate(-1);
    
    div.querySelector('#btn-close').onclick = () => this.closeUI();

    this.clearInputBtn.onclick = () => {
      this.input.value = '';
      this.input.focus();
      this.performSearch(''); 
    };
    
    let timeout;
    this.input.addEventListener('input', (e) => {
      this.clearInputBtn.style.display = e.target.value.length > 0 ? 'block' : 'none';
      
      clearTimeout(timeout);
      timeout = setTimeout(() => this.performSearch(e.target.value), 300);
    });
  }

  setupListeners() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (this.isVisible) {
          this.closeUI();
        } else {
          this.openUI(); 
        }
      }
      if (e.key === 'Escape' && this.isVisible) {
        this.closeUI();
      }
      if (e.key === 'Enter' && this.isVisible) {
        this.navigate(1);
      }
    });
  }

  openUI() {
    this.isVisible = true;
    this.overlay.style.display = 'block';
    this.input.focus();
    if (this.input.value.length > 0) {
        this.performSearch(this.input.value);
    }
  }

  closeUI() {
    this.isVisible = false;
    this.overlay.style.display = 'none';
    
    this.resetState(); 
  }

  resetState() {
    this.input.value = ''; 
    this.clearInputBtn.style.display = 'none'; 
    this.clearHighlights(); 
    this.updateStats(0); 
    this.results = [];
    this.currentIndex = -1;
  }

  performSearch(query) {
    this.clearHighlights();
    
    if (!query || query.length < 2) {
      this.updateStats(0);
      return;
    }

    const domain = window.location.hostname;
    const selector = this.selectors[domain] || 'p, li, .markdown'; 
    const elements = document.querySelectorAll(selector);
    
    this.results = [];
    const regex = new RegExp(`(${query})`, 'gi');

    elements.forEach(el => {
      if (el.innerText.trim() === '') return;
      
      if (regex.test(el.innerText)) {
         const originalHtml = el.innerHTML;
         if (!originalHtml.includes('<mark')) {
            el.innerHTML = originalHtml.replace(regex, '<mark class="ai-search-highlight">$1</mark>');
            const marks = el.querySelectorAll('.ai-search-highlight');
            marks.forEach(mark => this.results.push(mark));
         }
      }
    });

    this.currentIndex = -1;
    this.updateStats(this.results.length);
    
    if (this.results.length > 0) {
      this.navigate(1);
    }
  }

  navigate(direction) {
    if (this.results.length === 0) return;

    if (this.currentIndex >= 0 && this.results[this.currentIndex]) {
      this.results[this.currentIndex].classList.remove('active');
    }

    this.currentIndex += direction;
    if (this.currentIndex >= this.results.length) this.currentIndex = 0;
    if (this.currentIndex < 0) this.currentIndex = this.results.length - 1;

    const target = this.results[this.currentIndex];
    target.classList.add('active');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    this.updateStats(this.results.length);
  }

  clearHighlights() {
    document.querySelectorAll('.ai-search-highlight').forEach(mark => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize(); 
    });
    this.results = [];
  }

  updateStats(count) {
    const current = this.currentIndex >= 0 ? this.currentIndex + 1 : 0;
    this.countDisplay.style.color = count === 0 ? '#aaa' : '#fff';
    this.countDisplay.textContent = count > 0 ? `${current} / ${count}` : '0 found';
  }
}

new AIChatSearch();