// loader.js
document.addEventListener('DOMContentLoaded', function() {
    // Initialize loader
    initializeLoader();
});

function initializeLoader() {
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.getElementById('progress-percentage');
    const loadingWords = ['Preparing', 'Your', 'Canvas'];
    const loadingTextElement = document.querySelector('.loading-text');
    
    let progress = 0;
    const totalTime = 5000; // 5 seconds
    const updateInterval = 50; // Update every 50ms
    const increment = (100 * updateInterval) / totalTime;
    
    // Progress animation
    const progressTimer = setInterval(() => {
        progress += increment;
        
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressTimer);
            
            // Set session storage flag to indicate loader completed
            sessionStorage.setItem('loaderCompleted', 'true');
            
            // Small delay before redirect
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 300);
        }
        
        progressText.textContent = Math.round(progress) + '%';
        updateLoadingText(progress);
    }, updateInterval);
    
    // Update loading text based on progress
    function updateLoadingText(currentProgress) {
        const messages = [
            { progress: 0, text: ['Loading'] },
            { progress: 20, text: ['Preparing', 'Drawing', 'Tools'] },
            { progress: 40, text: ['Setting', 'Up', 'Colors'] },
            { progress: 60, text: ['Initializing', 'Art', 'Studio'] },
            { progress: 80, text: ['Almost', 'Ready', 'To Draw'] },
            { progress: 95, text: ['Welcome', 'To Your', 'Studio'] }
        ];
        
        const currentMessage = messages.reverse().find(msg => currentProgress >= msg.progress);
        
        if (currentMessage) {
            updateLoadingWords(currentMessage.text);
        }
    }
    
    function updateLoadingWords(newWords) {
        const wordElements = loadingTextElement.querySelectorAll('.loading-word');
        
        newWords.forEach((word, index) => {
            if (wordElements[index] && wordElements[index].textContent !== word) {
                // Fade out old word
                wordElements[index].style.opacity = '0';
                wordElements[index].style.transform = 'translateY(-10px)';
                
                setTimeout(() => {
                    wordElements[index].textContent = word;
                    wordElements[index].style.opacity = '1';
                    wordElements[index].style.transform = 'translateY(0)';
                }, 200);
            }
        });
    }
    
    // Add dynamic particle generation
    generateParticles();
    
    // Add mouse interaction effects
    addMouseEffects();
    
    // Preload the main application (optional)
    preloadMainApp();
}

// Generate additional particles dynamically
function generateParticles() {
    const particlesContainer = document.querySelector('.particles');
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf', '#ff8b94', '#b4a7d6'];
    
    // Create additional particles
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random properties
        const left = Math.random() * 100;
        const delay = Math.random() * 5;
        const duration = 6 + Math.random() * 4;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 2 + Math.random() * 3;
        
        particle.style.left = left + '%';
        particle.style.animationDelay = delay + 's';
        particle.style.animationDuration = duration + 's';
        particle.style.background = color;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.boxShadow = `0 0 10px ${color}`;
        
        particlesContainer.appendChild(particle);
    }
}

// Add mouse interaction effects
function addMouseEffects() {
    const container = document.querySelector('.loader-container');
    const colorDots = document.querySelectorAll('.color-dot');
    
    // Mouse move effect on background
    container.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        
        // Update CSS custom properties for subtle parallax effect
        document.documentElement.style.setProperty('--mouse-x', x + '%');
        document.documentElement.style.setProperty('--mouse-y', y + '%');
        
        // Create ripple effect at cursor position
        createRipple(e.clientX, e.clientY);
    });
    
    // Hover effects on color dots
    colorDots.forEach(dot => {
        dot.addEventListener('mouseenter', () => {
            dot.style.transform = 'scale(1.5)';
            dot.style.filter = 'brightness(1.3)';
        });
        
        dot.addEventListener('mouseleave', () => {
            dot.style.transform = 'scale(1)';
            dot.style.filter = 'brightness(1)';
        });
    });
}

// Create ripple effect
function createRipple(x, y) {
    // Throttle ripple creation
    if (createRipple.lastCall && Date.now() - createRipple.lastCall < 100) {
        return;
    }
    createRipple.lastCall = Date.now();
    
    const ripple = document.createElement('div');
    ripple.style.position = 'absolute';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.width = '20px';
    ripple.style.height = '20px';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(255, 255, 255, 0.1)';
    ripple.style.transform = 'translate(-50%, -50%)';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '5';
    ripple.style.animation = 'rippleExpand 0.8s ease-out forwards';
    
    document.body.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.parentNode.removeChild(ripple);
        }
    }, 800);
}

// Add ripple animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleExpand {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
        }
    }
    
    /* Mouse-based parallax effect */
    .floating-shape {
        transform: translateX(calc(var(--mouse-x, 50%) * 0.02 - 1%)) 
                   translateY(calc(var(--mouse-y, 50%) * 0.02 - 1%));
        transition: transform 0.3s ease-out;
    }
`;
document.head.appendChild(style);

// Preload main application resources 
function preloadMainApp() {
    const resourcesToPreload = [
        'index.html',
        'style.css',
        'sketch.js',
        'p5.min.js'
    ];
    
    resourcesToPreload.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        
        if (resource.endsWith('.css')) {
            link.as = 'style';
        } else if (resource.endsWith('.js')) {
            link.as = 'script';
        } else if (resource.endsWith('.html')) {
            link.as = 'document';
        }
        
        link.href = resource;
        document.head.appendChild(link);
    });
}

// Handle page visibility change 
document.addEventListener('visibilitychange', () => {
    const animations = document.querySelectorAll('*');
    
    if (document.hidden) {
        animations.forEach(el => {
            el.style.animationPlayState = 'paused';
        });
    } else {
        animations.forEach(el => {
            el.style.animationPlayState = 'running';
        });
    }
});

// Prevent context menu and selection for better UX
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('selectstart', e => e.preventDefault());

// Handle keyboard interactions
document.addEventListener('keydown', (e) => {
    // Allow ESC to skip loader (for development)
    if (e.key === 'Escape') {
        sessionStorage.setItem('loaderCompleted', 'true');
        window.location.href = 'index.html';
    }
    
    // Space bar for interaction
    if (e.key === ' ') {
        e.preventDefault();
        // Add a fun effect when space is pressed
        const colorDots = document.querySelectorAll('.color-dot');
        colorDots.forEach((dot, index) => {
            setTimeout(() => {
                dot.style.transform = 'scale(1.5)';
                setTimeout(() => {
                    dot.style.transform = 'scale(1)';
                }, 200);
            }, index * 100);
        });
    }
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('Loader error:', e.error);
    // Fallback: redirect to main app if there's an error
    sessionStorage.setItem('loaderCompleted', 'true');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
});