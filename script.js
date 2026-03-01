document.addEventListener('DOMContentLoaded', () => {
    /* ----------------------------------------------------- */
    /* 1. Custom Magnetic Cursor                             */
    /* ----------------------------------------------------- */
    const cursor = document.getElementById('cursor');
    const magnets = document.querySelectorAll('.magnet, .portal-input, .bento-card');

    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%))`;
    });

    magnets.forEach(magnet => {
        magnet.addEventListener('mouseenter', () => {
            document.body.classList.add('magnet-active');
        });
        magnet.addEventListener('mouseleave', () => {
            document.body.classList.remove('magnet-active');
        });
    });

    /* ----------------------------------------------------- */
    /* 2. Web Audio API - Sound Effects                      */
    /* ----------------------------------------------------- */
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new AudioContext();
        }
        if(audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Initialize on first interaction
    document.body.addEventListener('click', initAudio, { once: true });
    document.body.addEventListener('keydown', initAudio, { once: true });

    function playClick() {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    }

    function playHum() {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(60, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }

    // Attach Sounds
    document.querySelectorAll('[data-click-sound]').forEach(el => {
        el.addEventListener('click', playClick);
    });
    
    document.querySelectorAll('[data-hover-sound]').forEach(el => {
        el.addEventListener('mouseenter', playHum);
    });

    /* ----------------------------------------------------- */
    /* 3. The Matchmaker - Input Portals & Connection Beam   */
    /* ----------------------------------------------------- */
    const offerInput = document.getElementById('offer-skill');
    const wantInput = document.getElementById('want-skill');
    const energyCore = document.querySelector('.energy-core');
    const connectionBeam = document.querySelector('.connection-beam');

    function checkConnection() {
        const offerVal = offerInput.value.trim();
        const wantVal = wantInput.value.trim();

        if (offerVal.length > 0 && wantVal.length > 0) {
            energyCore.classList.add('active');
            connectionBeam.classList.add('shoot');
            if(audioCtx) playClick(); // Optional trigger sound
        } else {
            energyCore.classList.remove('active');
            connectionBeam.classList.remove('shoot');
        }
    }

    offerInput.addEventListener('input', checkConnection);
    wantInput.addEventListener('input', checkConnection);

    /* ----------------------------------------------------- */
    /* 4. Slot Machine Roulette Button                       */
    /* ----------------------------------------------------- */
    const rouletteBtn = document.getElementById('roulette-btn');
    const slotReel = document.querySelector('.slot-reel');
    const rouletteResult = document.getElementById('roulette-result');
    let isSpinning = false;
    
    // Array to hold matched farzi data
    const matchResults = [
        "Matched! Teach React for Guitar.",
        "Matched! SEO for Arabic Calligraphy.",
        "Matched! Python Script for UI/UX.",
        "Matched! Web3 for Meal Prep.",
        "Matched! Video Editing for Data Analysis."
    ];

    rouletteBtn.addEventListener('click', () => {
        if (isSpinning) return;
        isSpinning = true;
        
        // Reset animation
        slotReel.style.animation = 'none';
        slotReel.offsetHeight; /* trigger reflow */
        slotReel.style.animation = null; 
        
        rouletteResult.style.opacity = '0';
        
        // Add spin class
        slotReel.classList.add('slot-spin');
        if(audioCtx) playHum();

        setTimeout(() => {
            slotReel.classList.remove('slot-spin');
            // Mock random result logic
            const randomMatch = matchResults[Math.floor(Math.random() * matchResults.length)];
            rouletteResult.innerText = randomMatch;
            rouletteResult.style.opacity = '1';
            
            if(audioCtx) playClick();
            isSpinning = false;
        }, 2000); // 2s duration matches CSS animation
    });

    /* ----------------------------------------------------- */
    /* 5. Stats Digital Counter Roll-up                      */
    /* ----------------------------------------------------- */
    const counters = document.querySelectorAll('.counter');
    let observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = +counter.getAttribute('data-target');
                const suffix = counter.getAttribute('data-suffix') || '';
                
                let startTimestamp = null;
                const duration = 2000; // 2 seconds
                
                const step = (timestamp) => {
                    if (!startTimestamp) startTimestamp = timestamp;
                    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                    // easeOutQuart
                    const easeOut = 1 - Math.pow(1 - progress, 4);
                    
                    const currentObj = Math.floor(easeOut * target);
                    
                    // Format number with commas
                    counter.innerText = currentObj.toLocaleString() + suffix;
                    
                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    } else {
                        counter.innerText = target.toLocaleString() + suffix;
                    }
                };
                
                window.requestAnimationFrame(step);
                observer.unobserve(counter); // only animate once
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => {
        observer.observe(counter);
    });

    /* ----------------------------------------------------- */
    /* 6. 3D Matrix Grid Warp Background                     */
    /* ----------------------------------------------------- */
    const canvas = document.getElementById('matrix-grid');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let mouse = { x: 0, y: 0 };
    
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        mouse.x = width / 2;
        mouse.y = height / 2;
    }
    
    window.addEventListener('resize', resize);
    resize();

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    const gridSize = 40;
    
    function drawGrid() {
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(50, 255, 126, 0.4)'; // Cyber Lime with opacity
        
        const distortionRadius = 250;
        const maxDistortion = 15;

        // Draw Vertical Lines
        for (let x = 0; x <= width; x += gridSize) {
            ctx.beginPath();
            for (let y = 0; y <= height; y += gridSize) {
                let dx = x - mouse.x;
                let dy = y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                
                let distortedX = x;
                
                if (dist < distortionRadius) {
                    const force = (distortionRadius - dist) / distortionRadius;
                    distortedX -= dx * force * (maxDistortion / distortionRadius);
                }

                if (y === 0) {
                    ctx.moveTo(distortedX, y);
                } else {
                    ctx.lineTo(distortedX, y);
                }
            }
            ctx.stroke();
        }

        // Draw Horizontal Lines
        for (let y = 0; y <= height; y += gridSize) {
            ctx.beginPath();
            for (let x = 0; x <= width; x += gridSize) {
                let dx = x - mouse.x;
                let dy = y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                
                let distortedY = y;
                
                if (dist < distortionRadius) {
                    const force = (distortionRadius - dist) / distortionRadius;
                    distortedY -= dy * force * (maxDistortion / distortionRadius);
                }

                if (x === 0) {
                    ctx.moveTo(x, distortedY);
                } else {
                    ctx.lineTo(x, distortedY);
                }
            }
            ctx.stroke();
        }
        
        requestAnimationFrame(drawGrid);
    }
    
    drawGrid();

});
