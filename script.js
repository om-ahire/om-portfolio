document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Custom Cursor Logic
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    // Check if not on mobile width
    if(cursor && cursorFollower && window.innerWidth > 768) {
        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Immediate cursor mapping
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });
        
        // Follower smooth animation
        const animateFollower = () => {
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;
            
            cursorFollower.style.left = followerX + 'px';
            cursorFollower.style.top = followerY + 'px';
            
            requestAnimationFrame(animateFollower);
        };
        animateFollower();
        
        // Add hover classes
        document.querySelectorAll('a, button, .tilt-card, .magnetic, .magnetic-btn, .skill-stamp, .polaroid').forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hover-active'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hover-active'));
        });
    }

    // 2. Magnetic Buttons and Links Interaction
    const magnets = document.querySelectorAll('.magnetic, .magnetic-btn');
    if(window.innerWidth > 768) {
        magnets.forEach(magnet => {
            magnet.addEventListener('mousemove', function(e) {
                const bounding = magnet.getBoundingClientRect();
                const x = e.clientX - bounding.left;
                const y = e.clientY - bounding.top;
                const xc = bounding.width / 2;
                const yc = bounding.height / 2;
                const dx = x - xc;
                const dy = y - yc;
                
                // Pull elements toward the mouse pointer
                magnet.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
            });
            magnet.addEventListener('mouseleave', function() {
                magnet.style.transform = '';
                magnet.style.transition = 'transform 0.5s ease';
                setTimeout(() => { magnet.style.transition = ''; }, 500);
            });
        });
    }

    // 3. Draggable Elements Logic
    const draggables = document.querySelectorAll('.draggable');
    let isDragging = false;
    let currentDrag = null;
    let startX, startY;

    if (window.innerWidth > 768) {
        draggables.forEach(el => {
            // Read initial rotation from data attribute to keep the tilted look while dragging
            const initRotation = el.getAttribute('data-rotation') || '0deg';
            el.style.transform = `translate(0px, 0px) rotate(${initRotation})`;
            el.dataset.x = 0;
            el.dataset.y = 0;

            el.addEventListener('mousedown', (e) => {
                isDragging = true;
                currentDrag = el;
                startX = e.clientX - parseFloat(el.dataset.x);
                startY = e.clientY - parseFloat(el.dataset.y);
                
                el.style.zIndex = 100; // Bring to front
                document.body.classList.add('grab-active'); // Special cursor border
            });
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging || !currentDrag) return;
            e.preventDefault();
            
            const x = e.clientX - startX;
            const y = e.clientY - startY;
            const rotation = currentDrag.getAttribute('data-rotation') || '0deg';

            currentDrag.dataset.x = x;
            currentDrag.dataset.y = y;
            currentDrag.style.transform = `translate(${x}px, ${y}px) rotate(${rotation})`;
        });

        document.addEventListener('mouseup', () => {
            if (isDragging && currentDrag) {
                currentDrag.style.zIndex = 10; // Reset depth slightly
            }
            isDragging = false;
            currentDrag = null;
            document.body.classList.remove('grab-active');
        });
    }

    // 4. Scroll Progress Bar & Navbar Sticking
    const progressBar = document.querySelector('.scroll-progress');
    const navbar = document.querySelector('.navbar');
    const parallaxElements = document.querySelectorAll('.parallax-scroll');
    const scrollRotates = document.querySelectorAll('.scroll-rotate');
    const scrollShiftLefts = document.querySelectorAll('.scroll-shift-left');
    const scrollShiftRights = document.querySelectorAll('.scroll-shift-right');
    const scrollScales = document.querySelectorAll('.scroll-scale');

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY || document.documentElement.scrollTop;
        
        // Progress Bar
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollParam = (scrollTop = scrolled, scrollHeight) ? (scrolled / scrollHeight) * 100 : 0;
        if (progressBar) progressBar.style.width = scrollParam + '%';
        
        // Navbar
        if (navbar) {
            if (scrolled > 50) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        }

        // Global Background Drift
        document.body.style.backgroundPositionY = -(scrolled * 0.05) + 'px';
        
        // Parallax Elements (using data-speed)
        parallaxElements.forEach(el => {
            const speed = parseFloat(el.getAttribute('data-speed')) || 0;
            if(speed !== 0) el.style.transform = `translateY(${scrolled * speed}px)`; 
        });

        // Continuous Rotate (e.g. vintage seals)
        scrollRotates.forEach(el => {
            el.style.transform = `rotate(${scrolled * 0.05}deg)`;
        });

        // Continuous Shift Left / Right
        scrollShiftLefts.forEach(el => { el.style.transform = `translateX(-${scrolled * 0.15}px)`; });
        scrollShiftRights.forEach(el => { el.style.transform = `translateX(${scrolled * 0.15}px)`; });

        // Continuous Scale
        scrollScales.forEach(el => {
            const scaleAmount = 1 + (scrolled * 0.0003);
            el.style.transform = `scale(${Math.min(scaleAmount, 1.2)})`;
        });
    });

    // 5. Intersection Observer for Reveals
    const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-up, .slide-left, .expand-line').forEach(el => {
        scrollObserver.observe(el);
    });

    // 6. 3D Tilt Effect
    const tiltCards = document.querySelectorAll('.tilt-card:not(.draggable)'); // Don't conflict with draggable logic
    if(window.innerWidth > 768) {
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -5; 
                const rotateY = ((x - centerX) / centerX) * 5;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                card.style.zIndex = 20;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                card.style.zIndex = 1;
                card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
                setTimeout(() => { card.style.transition = ''; }, 500);
            });
        });
    }

    // 7. Floating Dust Particles Initialization
    const hero = document.getElementById('home');
    if (hero) {
        for(let i = 0; i < 40; i++) {
            let dust = document.createElement('div');
            dust.className = 'dust';
            dust.style.left = Math.random() * 100 + '%';
            dust.style.top = Math.random() * 100 + '%';
            dust.style.animationDuration = (Math.random() * 8 + 12) + 's'; 
            dust.style.animationDelay = (Math.random() * 5) + 's';
            hero.appendChild(dust);
        }
    }

    // 8. Typewriter Effect
    const subtitleElement = document.querySelector('.typewriter');
    if (subtitleElement) {
        const textToType = subtitleElement.innerHTML;
        subtitleElement.innerHTML = '';
        subtitleElement.style.borderRight = "2px solid var(--accent)";
        
        setTimeout(() => {
            let i = 0;
            const typingSpeed = 50; 
            function typeWriter() {
                if (i < textToType.length) {
                    subtitleElement.innerHTML += textToType.charAt(i);
                    i++;
                    setTimeout(typeWriter, typingSpeed);
                } else {
                    setTimeout(() => { subtitleElement.style.borderRightColor = 'transparent'; }, 1200);
                }
            }
            typeWriter();
        }, 800);
    }
    
    // Smooth Anchor Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, 
                    behavior: 'smooth'
                });
            }
        });
    });
});
