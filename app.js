/* -------------------------------------------------------------
   Anuj Jandhyala Portfolio - Interactive Logic (app.js)
   Features:
   1. Canvas Neural Network Particle System
   2. Subtitle Typing Text Effect
   3. Interactive CLI "Anuj AI Agent" Interpreter
   4. Scroll Animations & Intersection Observers
   5. Form Handler & Menu Toggle
------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. HEADER SCROLL & MOBILE NAV
    // ==========================================
    const header = document.getElementById('mainHeader');
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-item');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    mobileNavToggle.addEventListener('click', () => {
        document.body.classList.toggle('mobile-nav-active');
        navLinksContainer.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            document.body.classList.remove('mobile-nav-active');
            navLinksContainer.classList.remove('active');
        });
    });


    // ==========================================
    // 2. HERO TYPING EFFECT
    // ==========================================
    const typingText = document.getElementById('typingText');
    const phrases = [
        "risk-aware AI systems.",
        "stateful LangGraph agents.",
        "cost-optimized RAG pipelines.",
        "scalable FastAPI & Node.js backends."
    ];
    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 80;

    function type() {
        const currentPhrase = phrases[phraseIdx];
        
        if (isDeleting) {
            typingText.textContent = currentPhrase.substring(0, charIdx - 1);
            charIdx--;
            typingSpeed = 40; // delete faster
        } else {
            typingText.textContent = currentPhrase.substring(0, charIdx + 1);
            charIdx++;
            typingSpeed = 80;
        }

        if (!isDeleting && charIdx === currentPhrase.length) {
            isDeleting = true;
            typingSpeed = 2000; // pause at end of word
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            typingSpeed = 500; // pause before typing next
        }

        setTimeout(type, typingSpeed);
    }
    
    if (typingText) setTimeout(type, 1000);


    // ==========================================
    // 3. CANVAS NEURAL PARTICLES BACKGROUND
    // ==========================================
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let mouse = { x: null, y: null, radius: 150 };

        // Handle resize
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        }
        window.addEventListener('resize', resizeCanvas);
        
        // Track mouse position on desktop
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Particle Class
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = (Math.random() - 0.5) * 0.6;
                this.size = Math.random() * 2 + 1;
                // Alternate particle base colors
                this.color = Math.random() > 0.5 ? 'rgba(139, 92, 246, 0.45)' : 'rgba(6, 182, 212, 0.45)';
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off boundaries
                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            // Dynamically scale particles depending on screen size
            const count = Math.floor((canvas.width * canvas.height) / 18000);
            const maxCount = Math.min(count, 85);
            for (let i = 0; i < maxCount; i++) {
                particles.push(new Particle());
            }
        }

        function drawLines() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 110) {
                        // Closer connections are more opaque
                        const alpha = (1 - dist / 110) * 0.12;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }

                // Connect to mouse
                if (mouse.x !== null && mouse.y !== null) {
                    const mdx = particles[i].x - mouse.x;
                    const mdy = particles[i].y - mouse.y;
                    const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

                    if (mdist < mouse.radius) {
                        const alpha = (1 - mdist / mouse.radius) * 0.18;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            drawLines();
            requestAnimationFrame(animate);
        }

        // Initialize
        resizeCanvas();
        animate();
    }


    // ==========================================
    // 4. INTERACTIVE CLI AI TERMINAL CONSOLE
    // ==========================================
    const terminalInput = document.getElementById('terminalInput');
    const terminalOutput = document.getElementById('terminalOutput');
    const terminalBody = document.getElementById('terminalBody');
    const shortcutBtns = document.querySelectorAll('.shortcut-btn');

    // Terminal mock DB responses
    const terminalDatabase = {
        help: `
            <div class="terminal-line text-highlight">Available Commands:</div>
            <div class="terminal-line">  <span class="text-highlight">about</span>      - Executive writeup about Anuj's thesis & vision</div>
            <div class="terminal-line">  <span class="text-highlight">skills</span>     - List of core AI frameworks, backend stacks & databases</div>
            <div class="terminal-line">  <span class="text-highlight">projects</span>   - Detailed breakdown of independent engineering artifacts</div>
            <div class="terminal-line">  <span class="text-highlight">certs</span>      - Professional credentials and certifications</div>
            <div class="terminal-line">  <span class="text-highlight">contact</span>    - Connect endpoints (Email, GitHub, Location)</div>
            <div class="terminal-line">  <span class="text-highlight">clear</span>      - Clear terminal screen buffer</div>
        `,
        about: `
            <div class="terminal-line text-highlight">&gt; ANUJ JANDHYALA | PROFILE SUMMARY & BUSINESS THESIS:</div>
            <div class="terminal-line text-response">Third-year Computer Science Engineering student specializing in AI systems development and software risk mitigation. Currently seeking opportunities to bridge engineering complexity and business ROI.</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line text-response"><span class="text-highlight">The Thesis:</span> Many modern AI projects fail to transition to production because of cost instability, token latency, and risk variables. By holding an IRM Level 1 Enterprise Risk Management certification, Anuj engineers LangGraph workflows and FastAPI backend controllers that integrate safety guards, token budgets, and cached memory systems to protect business investments.</div>
        `,
        skills: `
            <div class="terminal-line text-highlight">&gt; CLASSIFIED CAPABILITIES MATRIX:</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line"><span class="text-highlight">AI Frameworks:</span> LangGraph (State Control, Routers), LangChain (LCEL), RAG Architectures, Claude AI, Dense Vector Retrieval.</div>
            <div class="terminal-line"><span class="text-highlight">Backend Stacks:</span> FastAPI, Node.js, Express, REST APIs.</div>
            <div class="terminal-line"><span class="text-highlight">Databases:</span> PostgreSQL, Pinecone Vector DB, FAISS, Firebase.</div>
            <div class="terminal-line"><span class="text-highlight">Tools & DevOps:</span> Git/GitHub, Postman API Testing, Railway, Netlify.</div>
        `,
        projects: `
            <div class="terminal-line text-highlight">&gt; PRODUCTION ARTIFACTS INVENTORY:</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line"><span class="text-highlight">1. CREDIT RISK RAG AGENT (Apr 2026 - May 2026)</span></div>
            <div class="terminal-line text-response">  * Production-grade LangGraph agentic pipeline analyzing Lending Club dataset (150k+ loans).</div>
            <div class="terminal-line text-response">  * Evaluates client risk scores combining dense vector embeddings with tabular XGBoost parameters.</div>
            <div class="terminal-line text-response">  * Capped API costs using cache engines and context compression.</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line"><span class="text-highlight">2. CAMPUSCONNECT (Feb 2026 - Apr 2026)</span></div>
            <div class="terminal-line text-response">  * Context-aware, real-time campus dashboard.</div>
            <div class="terminal-line text-response">  * Tech: React frontend, Node.js + Express backend, PostgreSQL, Firebase.</div>
            <div class="terminal-line text-response">  * Automated context switching and periodic refresh nodes.</div>
        `,
        certs: `
            <div class="terminal-line text-highlight">&gt; EARNED CREDENTIALS CERTIFICATION LOG:</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line">  [✔] <span class="text-highlight">IRM Level 1 Global ERM</span> - Institute of Risk Management, UK (Enterprise Risk)</div>
            <div class="terminal-line">  [✔] <span class="text-highlight">Claude Code in Action</span> - Anthropic Developer Network</div>
            <div class="terminal-line">  [✔] <span class="text-highlight">Claude 101 Certification</span> - Anthropic Core AI Principles</div>
        `,
        contact: `
            <div class="terminal-line text-highlight">&gt; CONNECTION SOCKET CHANNELS:</div>
            <div class="terminal-line"><br></div>
            <div class="terminal-line">  <span class="text-highlight">Email:</span>      jandhyalanuj@gmail.com</div>
            <div class="terminal-line">  <span class="text-highlight">Phone:</span>      +91 9963961208</div>
            <div class="terminal-line">  <span class="text-highlight">GitHub:</span>     https://github.com/AnujJandhyala12</div>
            <div class="terminal-line">  <span class="text-highlight">Location:</span>   Gachibowli, Hyderabad, 500032</div>
        `
    };

    // Process Terminal Commands
    function processCommand(rawInput) {
        const input = rawInput.trim().toLowerCase();
        
        // Append user input line to output history
        const userLine = document.createElement('div');
        userLine.className = 'terminal-line';
        userLine.innerHTML = `<span class="terminal-prompt">anuj-agent:~$</span> <span class="text-response">${rawInput}</span>`;
        terminalOutput.appendChild(userLine);
        
        if (input === 'clear') {
            terminalOutput.innerHTML = '';
        } else if (input === '') {
            // Do nothing on empty enter
        } else if (terminalDatabase[input]) {
            const resultDiv = document.createElement('div');
            resultDiv.innerHTML = terminalDatabase[input];
            terminalOutput.appendChild(resultDiv);
        } else {
            // Handle easter eggs or fallback error
            const errorDiv = document.createElement('div');
            errorDiv.className = 'terminal-line text-error';
            
            if (input === 'hello' || input === 'hi') {
                errorDiv.className = 'terminal-line text-highlight';
                errorDiv.innerHTML = "Hello user! Sandbox node connection stable. Access granted. Type 'about' to learn more.";
            } else if (input === 'sudo') {
                errorDiv.innerHTML = "Permission denied. Host kernel is securely managed. Anuj is the only administrator.";
            } else if (input === 'secret') {
                errorDiv.className = 'terminal-line text-welcome';
                errorDiv.innerHTML = "💡 Fun Fact: Anuj placed third in the All India NIFT 2023 writing competition. Creative writing matches well with code structure!";
            } else {
                errorDiv.innerHTML = `Command not recognized: '${rawInput}'. Type <span class="text-highlight">help</span> to query the agent database.`;
            }
            terminalOutput.appendChild(errorDiv);
        }
        
        // Keep scrolled to bottom
        setTimeout(() => {
            terminalBody.scrollTop = terminalBody.scrollHeight;
        }, 50);
    }

    if (terminalInput) {
        terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const command = terminalInput.value;
                processCommand(command);
                terminalInput.value = '';
            }
        });

        // Ensure clicking the terminal body focuses the input
        terminalBody.addEventListener('click', () => {
            terminalInput.focus();
        });
    }

    // Shortcut buttons click events
    shortcutBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const cmd = btn.getAttribute('data-cmd');
            processCommand(cmd);
            if (terminalInput) terminalInput.focus();
        });
    });


    // ==========================================
    // 5. INTERSECTION OBSERVER FOR SKILLS & NAVIGATION
    // ==========================================
    // Skill progress bars animation
    const skillSection = document.getElementById('skills');
    const progressBars = document.querySelectorAll('.skill-progress');

    if (skillSection && progressBars.length > 0) {
        const skillObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Set targets from inline style widths
                    progressBars.forEach(bar => {
                        const targetWidth = bar.parentElement.previousElementSibling.lastElementChild.textContent;
                        bar.style.width = targetWidth;
                    });
                    // Unobserve after animating once
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        skillObserver.observe(skillSection);
    }

    // Active navigation highlight based on scrolling section
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-item');

    if (sections.length > 0 && navItems.length > 0) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    
                    navItems.forEach(item => {
                        item.classList.remove('active');
                        // Match nav item href with section ID
                        if (item.getAttribute('href') === `#${id}`) {
                            item.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.4, rootMargin: "-10% 0px -40% 0px" });

        sections.forEach(section => {
            navObserver.observe(section);
        });
    }


    // ==========================================
    // 6. CONTACT FORM SUBMISSION
    // ==========================================
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const submitBtn = document.getElementById('submitBtn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Disable button and show sending state
            submitBtn.disabled = true;
            submitBtn.textContent = "Connecting node...";
            
            // Simulating API network delay
            setTimeout(() => {
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Message";
                
                // Show success feedback
                formSuccess.classList.remove('hidden');
                
                // Add contact event log in the terminal console if it's there
                const logLine = document.createElement('div');
                logLine.className = 'terminal-line text-welcome';
                logLine.innerHTML = `[SUCCESS] Incoming handshake request detected. Message routed to secure mailbox node.`;
                if (terminalOutput) {
                    terminalOutput.appendChild(logLine);
                    terminalBody.scrollTop = terminalBody.scrollHeight;
                }

                // Hide feedback after 5 seconds
                setTimeout(() => {
                    formSuccess.classList.add('hidden');
                }, 5000);
                
            }, 1200);
        });
    }
});
