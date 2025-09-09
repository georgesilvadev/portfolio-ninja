/* ========================================
   PORTFOLIO WEBSITE - JAVASCRIPT
   Versão: 2.0 - Refatorado e Otimizado
======================================== */

'use strict';

// ========================================
// CONFIGURAÇÕES GLOBAIS
// ========================================
const CONFIG = {
    animations: {
        duration: 300,
        easing: 'ease-in-out',
        staggerDelay: 100
    },
    breakpoints: {
        mobile: 768,
        tablet: 1024
    },
    scroll: {
        threshold: 100,
        hideHeaderThreshold: 200
    }
};

// ========================================
// UTILITÁRIOS
// ========================================
const Utils = {
    // Debounce function para otimizar performance
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function para scroll events
    throttle(func, limit) {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Verificar se é dispositivo móvel
    isMobile() {
        return window.innerWidth <= CONFIG.breakpoints.mobile;
    },

    // Verificar se prefere movimento reduzido
    prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
};

// ========================================
// GERENCIADOR DE NAVEGAÇÃO
// ========================================
const Navigation = {
    init() {
        this.hamburger = document.querySelector('.hamburger');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');

        this.bindEvents();
        this.initSmoothScrolling();
    },

    bindEvents() {
        // Toggle menu mobile
        if (this.hamburger && this.navMenu) {
            this.hamburger.addEventListener('click', () => this.toggleMobileMenu());
        }

        // Fechar menu ao clicar em link
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMobileMenu());
        });

        // Fechar menu ao clicar fora
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.navbar') && this.navMenu.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });

        // Fechar menu com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.navMenu.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });
    },

    toggleMobileMenu() {
        this.hamburger.classList.toggle('active');
        this.navMenu.classList.toggle('active');

        // Acessibilidade
        const isExpanded = this.navMenu.classList.contains('active');
        this.hamburger.setAttribute('aria-expanded', isExpanded);

        // Prevenir scroll do body quando menu aberto
        document.body.style.overflow = isExpanded ? 'hidden' : '';
    },

    closeMobileMenu() {
        this.hamburger.classList.remove('active');
        this.navMenu.classList.remove('active');
        this.hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    },

    initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]:not(.portfolio-link)').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');

                // Fechar menu mobile se estiver aberto
                this.closeMobileMenu();

                // Remover foco do botão clicado
                anchor.blur();

                // Tratamento especial para diferentes seções
                if (targetId === '#home') {
                    // Para início, ir até o topo absoluto
                    window.scrollTo({
                        top: 0,
                        behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
                    });
                } else {
                    // Para outras seções, compensar header fixo
                    const target = document.querySelector(targetId);
                    if (target) {
                        // Calcular altura real do header
                        const header = document.querySelector('.header');
                        const headerHeight = header.offsetHeight;

                        // Margem extra para não ficar colado
                        const extraMargin = 30;

                        // Posição do elemento menos altura do header e margem
                        const elementTop = target.getBoundingClientRect().top + window.pageYOffset;
                        const targetPosition = elementTop - headerHeight - extraMargin;

                        window.scrollTo({
                            top: Math.max(0, targetPosition),
                            behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
                        });
                    }
                }
            });
        });
    }
};

// ========================================
// GERENCIADOR DE HEADER
// ========================================
const Header = {
    init() {
        this.header = document.querySelector('.header');
        this.lastScrollY = window.scrollY;

        this.bindEvents();
        this.initTextVisibility();
    },

    bindEvents() {
        // Scroll otimizado com throttle
        window.addEventListener('scroll', Utils.throttle(() => {
            this.handleScroll();
        }, 16)); // ~60fps
    },

    handleScroll() {
        const currentScrollY = window.scrollY;

        // Manter estilo fixo do header
        this.header.style.background = 'var(--bg-dark)';
        this.header.style.borderBottom = '2px solid var(--primary-color)';
        this.header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.3)';

        // Opcional: Hide/Show header baseado na direção do scroll
        // Descomente se quiser esse comportamento
        /*
        if (currentScrollY > this.lastScrollY && currentScrollY > CONFIG.scroll.hideHeaderThreshold) {
            this.header.style.transform = 'translateY(-100%)';
        } else {
            this.header.style.transform = 'translateY(0)';
        }
        */

        this.lastScrollY = currentScrollY;
    },

    initTextVisibility() {
        const textElements = document.querySelectorAll(
            '.section-title, .section-subtitle, .about-text h3, .about-text p, .skill-item'
        );

        // Adicionar classe de transição
        textElements.forEach(element => {
            element.classList.add('smooth-color-transition');
        });

        const checkVisibility = Utils.throttle(() => {
            const headerRect = this.header.getBoundingClientRect();

            textElements.forEach(element => {
                const elementRect = element.getBoundingClientRect();
                const isInHeader = (
                    elementRect.top < headerRect.bottom &&
                    elementRect.bottom > headerRect.top
                );

                element.classList.toggle('text-in-header', isInHeader);
            });
        }, 16);

        window.addEventListener('scroll', checkVisibility);
        checkVisibility(); // Execução inicial
    }
};

// ========================================
// GERENCIADOR DE PORTFÓLIO
// ========================================
const Portfolio = {
    init() {
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.portfolioItems = document.querySelectorAll('.portfolio-item');

        this.bindEvents();
        this.initPortfolioLinks();
    },

    bindEvents() {
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => this.handleFilter(e));
        });
    },

    handleFilter(e) {
        const button = e.target;
        const filterValue = button.getAttribute('data-filter');

        // Atualizar botões ativos
        this.filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
        });

        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');

        // Filtrar itens com animação
        this.filterItems(filterValue);
    },

    filterItems(filterValue) {
        this.portfolioItems.forEach((item, index) => {
            const category = item.getAttribute('data-category');
            const shouldShow = filterValue === 'all' || category === filterValue;

            if (shouldShow) {
                item.style.display = 'block';

                if (!Utils.prefersReducedMotion()) {
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1) translateY(0)';
                    }, index * 50);
                } else {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1) translateY(0)';
                }
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8) translateY(20px)';

                setTimeout(() => {
                    item.style.display = 'none';
                }, Utils.prefersReducedMotion() ? 0 : CONFIG.animations.duration);
            }
        });
    },

    initPortfolioLinks() {
        document.querySelectorAll('.portfolio-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');

                // Apenas processar links internos
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);

                    if (target) {
                        target.scrollIntoView({
                            behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth',
                            block: 'start'
                        });
                    }
                }
                // Links externos funcionam normalmente
            });
        });
    }
};

// ========================================
// GERENCIADOR DE FORMULÁRIO
// ========================================
const ContactForm = {
    init() {
        this.form = document.querySelector('.contact-form');
        if (!this.form) return;

        this.nameInput = this.form.querySelector('input[name="name"]');
        this.emailInput = this.form.querySelector('input[name="email"]');
        this.messageInput = this.form.querySelector('textarea[name="message"]');

        this.bindEvents();
    },

    bindEvents() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Validação em tempo real
        [this.nameInput, this.emailInput, this.messageInput].forEach(input => {
            if (input) {
                input.addEventListener('blur', () => this.validateField(input));
                input.addEventListener('input', () => this.clearError(input));
            }
        });
    },

    handleSubmit(e) {
        e.preventDefault();

        const formData = {
            name: this.nameInput?.value.trim() || '',
            email: this.emailInput?.value.trim() || '',
            message: this.messageInput?.value.trim() || ''
        };

        // Reset erros anteriores
        this.clearAllErrors();

        // Validar formulário
        if (!this.validateForm(formData)) {
            this.showNotification('Por favor, preencha todos os campos corretamente.', 'error');
            return;
        }

        // Simular envio (substituir por integração real)
        this.submitForm(formData);
    },

    validateForm(data) {
        let isValid = true;

        if (!data.name) {
            this.showError(this.nameInput);
            isValid = false;
        }

        if (!data.email || !this.isValidEmail(data.email)) {
            this.showError(this.emailInput);
            isValid = false;
        }

        if (!data.message) {
            this.showError(this.messageInput);
            isValid = false;
        }

        return isValid;
    },

    validateField(input) {
        const value = input.value.trim();

        if (input === this.emailInput) {
            return value && this.isValidEmail(value);
        }

        return value.length > 0;
    },

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    showError(input) {
        if (input) {
            input.style.borderColor = '#ef4444';
            input.setAttribute('aria-invalid', 'true');
        }
    },

    clearError(input) {
        if (input) {
            input.style.borderColor = 'var(--border-color)';
            input.removeAttribute('aria-invalid');
        }
    },

    clearAllErrors() {
        [this.nameInput, this.emailInput, this.messageInput].forEach(input => {
            this.clearError(input);
        });
    },

    // Substitua a função submitForm no ContactForm:
    async submitForm(data) {
        try {
            // Mostrar loading
            const submitBtn = this.form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span>Enviando...</span>';
            submitBtn.disabled = true;

            // Configuração EmailJS
            emailjs.init("91_WdiBPeCdcV1swQ"); // Pegar no painel EmailJS

            const templateParams = {
                from_name: data.name,
                from_email: data.email,
                message: data.message,
                to_email: 'sitesgabriel.george@gmail.com'
            };

            // Enviar email
            await emailjs.send(
                'service_obzqrkr',    // Pegar no painel EmailJS
                'template_ujm76jh',   // Pegar no painel EmailJS
                templateParams
            );

            this.showNotification('Mensagem enviada com sucesso! Retornarei em breve.', 'success');
            this.form.reset();

        } catch (error) {
            console.error('Erro ao enviar:', error);
            this.showNotification('Erro ao enviar mensagem. Tente novamente.', 'error');
        } finally {
            // Restaurar botão
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    },

    showNotification(message, type) {
        Notifications.show(message, type);
    }
};

// ========================================
// SISTEMA DE NOTIFICAÇÕES
// ========================================
const Notifications = {
    show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');

        // Estilos
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 2rem',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '400px',
            wordWrap: 'break-word',
            background: type === 'success'
                ? 'var(--primary-color)'
                : type === 'error'
                    ? '#ef4444'
                    : '#3b82f6'
        });

        if (type === 'success') {
            notification.style.color = 'var(--bg-dark)';
        }

        document.body.appendChild(notification);

        // Animar entrada
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });

        // Remover após duração especificada
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, duration);
    }
};

// ========================================
// SISTEMA DE ANIMAÇÕES
// ========================================
const Animations = {
    init() {
        if (Utils.prefersReducedMotion()) {
            this.disableAnimations();
            return;
        }

        this.initIntersectionObserver();
        this.initParallaxEffect();
        this.initTypingEffect();
        this.initLoadAnimations();
    },

    disableAnimations() {
        const style = document.createElement('style');
        style.textContent = `
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        `;
        document.head.appendChild(style);
    },

    initIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-up');
                    observer.unobserve(entry.target); // Animar apenas uma vez
                }
            });
        }, observerOptions);

        // Observar elementos para animação
        document.querySelectorAll('.service-card, .portfolio-item, .stat-item, .contact-item').forEach(el => {
            observer.observe(el);
        });

        // Animações específicas para skills
        this.initSkillsAnimation();
    },

    initSkillsAnimation() {
        const skillItems = document.querySelectorAll('.skill-item');
        const skillObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateX(0)';
                    }, index * CONFIG.animations.staggerDelay);
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        skillItems.forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-30px)';
            item.style.transition = 'all 0.5s ease';
            skillObserver.observe(item);
        });
    },

    initParallaxEffect() {
        if (Utils.isMobile()) return; // Desabilitar parallax no mobile

        const parallaxElements = document.querySelectorAll('.hero, .floating-card');

        const handleParallax = Utils.throttle(() => {
            const scrolled = window.pageYOffset;

            parallaxElements.forEach(element => {
                if (element.classList.contains('hero')) {
                    const speed = scrolled * 0.3;
                    element.style.transform = `translateY(${speed}px)`;
                } else if (element.classList.contains('floating-card')) {
                    const speed = scrolled * 0.5;
                    element.style.transform = `translateY(${-speed}px) rotate(5deg)`;
                }
            });
        }, 16);

        window.addEventListener('scroll', handleParallax);
    },

    initTypingEffect() {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;

        const originalText = heroTitle.innerHTML;

        const typeWriter = (element, text, speed = 60) => {
            let i = 0;
            element.innerHTML = '';

            const type = () => {
                if (i < text.length) {
                    if (text.charAt(i) === '<') {
                        const tagEnd = text.indexOf('>', i);
                        element.innerHTML += text.substring(i, tagEnd + 1);
                        i = tagEnd + 1;
                    } else {
                        element.innerHTML += text.charAt(i);
                        i++;
                    }
                    setTimeout(type, speed);
                }
            };

            type();
        };

        // Delay para garantir que a página carregou
        setTimeout(() => {
            typeWriter(heroTitle, originalText);
        }, 500);
    },

    initLoadAnimations() {
        const elementsToAnimate = document.querySelectorAll('.hero-title, .hero-subtitle, .hero-buttons');

        elementsToAnimate.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.6s ease';

            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, index * 200 + 1000); // Delay inicial de 1s
        });
    },

    createParticles() {
        if (Utils.isMobile() || Utils.prefersReducedMotion()) return;

        const hero = document.querySelector('.hero');
        if (!hero) return;

        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'particles';
        particlesContainer.setAttribute('aria-hidden', 'true');

        Object.assign(particlesContainer.style, {
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: '0'
        });

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            Object.assign(particle.style, {
                position: 'absolute',
                width: '2px',
                height: '2px',
                background: 'var(--primary-color)',
                borderRadius: '50%',
                opacity: Math.random() * 0.5 + 0.2,
                left: Math.random() * 100 + '%',
                top: Math.random() * 100 + '%',
                animation: `float ${Math.random() * 3 + 2}s ease-in-out infinite alternate`
            });
            particlesContainer.appendChild(particle);
        }

        hero.appendChild(particlesContainer);

        // Adicionar CSS da animação
        if (!document.querySelector('#particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.textContent = `
                @keyframes float {
                    0% { transform: translateY(0px) rotate(0deg); }
                    100% { transform: translateY(-20px) rotate(180deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }
};

// ========================================
// INICIALIZAÇÃO PRINCIPAL
// ========================================
const App = {
    init() {
        // Aguardar DOM estar pronto
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    },

    start() {
        try {
            // Inicializar módulos
            Navigation.init();
            Header.init();
            Portfolio.init();
            ContactForm.init();

            // Aguardar carregamento completo para animações
            if (document.readyState === 'complete') {
                this.initAnimations();
            } else {
                window.addEventListener('load', () => this.initAnimations());
            }

            // Adicionar classe de carregamento completo
            document.body.classList.add('loaded');

        } catch (error) {
            console.error('Erro na inicialização:', error);
        }
    },

    initAnimations() {
        Animations.init();
        Animations.createParticles();
    }
};

// ========================================
// INICIALIZAR APLICAÇÃO
// ========================================
App.init();

// ========================================
// TRATAMENTO DE ERROS GLOBAIS
// ========================================
window.addEventListener('error', (e) => {
    console.error('Erro JavaScript:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Promise rejeitada:', e.reason);
});

// ========================================
// GERENCIADOR DE CTAs
// ========================================
const CTAManager = {
    init() {
        this.setupCTATracking();
        this.setupScrollTrigger();
    },

    setupCTATracking() {
        // Rastrear cliques nos CTAs
        document.querySelectorAll('.cta-contact').forEach(cta => {
            cta.addEventListener('click', (e) => {
                // Analytics ou tracking aqui se necessário
                console.log('CTA clicado:', cta.closest('section').id || 'hero');
                
                // Adicionar classe para animação
                cta.classList.add('clicked');
                setTimeout(() => cta.classList.remove('clicked'), 300);
            });
        });
    },

    setupScrollTrigger() {
        // Animar CTAs quando entrarem na viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '0px 0px -50px 0px'
        });

        document.querySelectorAll('.section-cta').forEach(cta => {
            observer.observe(cta);
        });
    }
};

// Adicione na inicialização do App
// const App = {
//     init() {
//         // ... outras inicializações
//         CTAManager.init();
//     }
// };

// ========================================
// EXPOSIÇÃO GLOBAL PARA DEBUG (REMOVER EM PRODUÇÃO)
// ========================================
if (process?.env?.NODE_ENV === 'development') {
    window.PortfolioApp = {
        Navigation,
        Header,
        Portfolio,
        ContactForm,
        Animations,
        Utils,
        CONFIG
    };
}