// Initialize Telegram WebApp
const tg = window.Telegram.WebApp;
tg.expand(); // Expand to full screen
tg.setHeaderColor('#ffffff'); // Match header to theme
tg.setBackgroundColor('#f2f2f2');

// RSS Feed URLs
const FEEDS = {
    'top-stories': 'https://feeds.bbci.co.uk/news/rss.xml',
    'world': 'https://feeds.bbci.co.uk/news/world/rss.xml',
    'business': 'https://feeds.bbci.co.uk/news/business/rss.xml',
    'technology': 'https://feeds.bbci.co.uk/news/technology/rss.xml'
};

// DOM Elements
const header = document.getElementById('appHeader');
const newsContainer = document.getElementById('newsContainer');
const tabButtons = document.querySelectorAll('.tab-btn');
const telegramPill = document.getElementById('tgPill');

// State
let currentFeed = 'world';
let lastScrollTop = 0;
let pillAnimationTimeout;
let pillMinimizeTimeout;

// 1. Handle Disappearing Header on Scroll
window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        // Scrolling down & past threshold -> hide header
        header.classList.add('hidden');
    } else if (scrollTop < lastScrollTop) {
        // Scrolling up -> show header
        header.classList.remove('hidden');
    }
    
    lastScrollTop = scrollTop;
}, { passive: true });

// 2. Fetch and Parse RSS Feed
async function fetchFeed(feedKey) {
    const url = FEEDS[feedKey];
    newsContainer.innerHTML = '<div class="loader"><i class="fas fa-spinner fa-spin"></i> Loading news...</div>';
    
    try {
        // Use a CORS proxy to bypass restrictions (for development)
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        const data = await response.json();
        
        // Parse the XML content
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data.contents, "text/xml");
        const items = xmlDoc.querySelectorAll('item');
        
        // Render news cards
        newsContainer.innerHTML = '';
        items.forEach((item, index) => {
            if (index >= 15) return; // Limit to 15 items
            
            const title = item.querySelector('title')?.textContent || 'No title';
            const description = item.querySelector('description')?.textContent || '';
            const link = item.querySelector('link')?.textContent || '#';
            const pubDate = item.querySelector('pubDate')?.textContent || '';
            
            const newsCard = document.createElement('article');
            newsCard.className = 'news-card';
            newsCard.innerHTML = `
                <h3>${title}</h3>
                <p>${description.replace(/<[^>]*>/g, '')}</p>
                <div class="meta">
                    <span>${formatDate(pubDate)}</span>
                    <a href="${link}" target="_blank" style="color: var(--tg-theme-link-color);">Read more →</a>
                </div>
            `;
            newsContainer.appendChild(newsCard);
        });
        
    } catch (error) {
        console.error('Error fetching feed:', error);
        newsContainer.innerHTML = `
            <div class="news-card" style="text-align: center;">
                <h3>Unable to load news</h3>
                <p>Please check your connection or try again later.</p>
            </div>
        `;
    }
}

// Helper: Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 3. Handle Tab Switching
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active tab
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Load new feed
        currentFeed = button.dataset.feed;
        fetchFeed(currentFeed);
        
        // Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// 4. Animated Telegram Button Sequence
function animateTelegramPill() {
    // Reset any existing timeouts
    clearTimeout(pillAnimationTimeout);
    clearTimeout(pillMinimizeTimeout);
    
    // Initial state: hidden above screen
    telegramPill.style.top = '-60px';
    telegramPill.classList.remove('minimized');
    
    // Sequence 1: Drop down after 30 seconds
    pillAnimationTimeout = setTimeout(() => {
        telegramPill.style.top = '30px'; // Drop down
        
        // Sequence 2: Minimize to corner after 1 minute of display
        pillMinimizeTimeout = setTimeout(() => {
            telegramPill.classList.add('minimized');
        }, 60000); // 60 seconds
    }, 30000); // 30 seconds
}

// 5. Initialize App
function initApp() {
    // Load initial feed
    fetchFeed(currentFeed);
    
    // Start button animation sequence
    animateTelegramPill();
    
    // Re-initialize animations if user interacts with pill
    telegramPill.addEventListener('click', () => {
        // Restart animation sequence after click
        setTimeout(animateTelegramPill, 30000);
    });
}

// Run initialization when page loads
window.addEventListener('DOMContentLoaded', initApp);