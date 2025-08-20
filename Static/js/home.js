document.addEventListener('DOMContentLoaded', function() {
    // Create animated safety dots
    function createSafetyDots() {
        const container = document.createElement('div');
        container.className = 'safety-dots';
        document.body.appendChild(container);
        
        const dotCount = Math.floor(window.innerWidth / 20);
        
        for (let i = 0; i < dotCount; i++) {
            const dot = document.createElement('div');
            dot.className = 'safety-dot';
            
            const left = Math.random() * 100;
            const delay = Math.random() * 15;
            const duration = 10 + Math.random() * 10;
            
            dot.style.left = `${left}%`;
            dot.style.top = '120%';
            dot.style.animationDelay = `${delay}s`;
            dot.style.animationDuration = `${duration}s`;
            
            container.appendChild(dot);
        }
    }
    
    // Initialize animations
    createSafetyDots();
    
    // Recreate dots on resize
    window.addEventListener('resize', function() {
        document.querySelector('.safety-dots').remove();
        createSafetyDots();
    });
    
    // Add safety dots animation styles
    const style = document.createElement('style');
    style.innerHTML = `
        .safety-dots {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
            pointer-events: none;
            overflow: hidden;
        }
        
        .safety-dot {
            position: absolute;
            width: 8px;
            height: 8px;
            background-color: #43a047;
            border-radius: 50%;
            opacity: 0.6;
            animation: floatDot 15s infinite linear;
        }
        
        @keyframes floatDot {
            0% { transform: translateY(0) translateX(0); opacity: 0; }
            10% { opacity: 0.6; }
            90% { opacity: 0.6; }
            100% { transform: translateY(-100vh) translateX(20px); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
});