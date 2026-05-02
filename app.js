document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const startBtn = document.getElementById('start-quiz-btn');
    const heroSection = document.getElementById('hero-section');
    const quizSection = document.getElementById('quiz-section');
    const emailGateSection = document.getElementById('email-gate-section');
    const resultsSection = document.getElementById('results-section');
    
    const questions = [
        document.getElementById('q1'),
        document.getElementById('q2'),
        document.getElementById('q3')
    ];
    const progressBar = document.getElementById('progress-bar');
    const emailForm = document.getElementById('email-form');
    
    // Result Elements
    const resultTitle = document.getElementById('result-title');
    const resultDescription = document.getElementById('result-description');
    const resultImage = document.getElementById('result-image');
    
    let currentQuestionIndex = 0;
    
    // Simple scoring state to track responses
    const scores = {
        cozy: 0,
        premium: 0,
        sellable: 0,
        playful: 0
    };

    // Images generated mapping
    // We assume the images are in the assets folder
    const images = {
        cozy: 'assets/cozy_bunny_result_1777680070868.png',
        premium: 'assets/premium_bunny_result_1777680088994.png',
        sellable: 'assets/hero_bunny_1777680056478.png', // reusing hero for sellable
        playful: 'assets/hero_bunny_1777680056478.png' // reusing hero for playful
    };

    // 1. Start Quiz
    startBtn.addEventListener('click', () => {
        heroSection.classList.remove('active');
        heroSection.classList.add('hidden');
        
        quizSection.classList.remove('hidden');
        quizSection.classList.add('active');
        
        updateProgressBar();
    });

    // 2. Handle Question Options Clicks
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Add score
            const value = e.target.closest('.option-btn').dataset.value;
            if(value && scores[value] !== undefined) {
                scores[value]++;
            }

            // Visual feedback
            btn.style.backgroundColor = 'var(--primary-cta)';
            btn.style.color = '#fff';

            // Slight delay for UX
            setTimeout(() => {
                nextQuestion();
            }, 400);
        });
    });

    function nextQuestion() {
        questions[currentQuestionIndex].classList.add('hidden');
        questions[currentQuestionIndex].classList.remove('active');
        
        currentQuestionIndex++;
        
        if (currentQuestionIndex < questions.length) {
            // Show next question
            questions[currentQuestionIndex].classList.remove('hidden');
            questions[currentQuestionIndex].classList.add('active', 'fade-in');
            updateProgressBar();
        } else {
            // Quiz finished, show Email Gate
            quizSection.classList.remove('active');
            quizSection.classList.add('hidden');
            
            emailGateSection.classList.remove('hidden');
            emailGateSection.classList.add('active');
        }
    }

    function updateProgressBar() {
        const percentage = ((currentQuestionIndex + 1) / questions.length) * 100;
        progressBar.style.width = percentage + '%';
    }

    // 3. Handle Email Submit
    emailForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('user-email').value;
        const submitBtn = emailForm.querySelector('button[type="submit"]');
        submitBtn.textContent = "جاري الإرسال... ✨";
        submitBtn.disabled = true;

        // Calculate max trait
        let maxTrait = 'cozy';
        let maxScore = -1;
        for (const [trait, score] of Object.entries(scores)) {
            if (score > maxScore) { maxScore = score; maxTrait = trait; }
        }

        // ==========================================
        // ربط جوجل شيت (Google Sheets Integration)
        // ==========================================
        const scriptURL = 'https://script.google.com/macros/s/AKfycbyQ1nAZaZ9GwnGGS5RCKgJaxY4u79SKlMJL6npRzHONzr6DI8xvTs07KcIJi7pkesHC/exec';
        
        const formData = new FormData();
        formData.append('email', email);
        formData.append('trait', maxTrait);

        fetch(scriptURL, { 
            method: 'POST', 
            mode: 'no-cors', // مهم جداً لتجنب مشاكل المتصفح
            body: formData
        }).then(response => {
            // في حالة no-cors لا يمكننا قراءة الرد، لكن الطلب يكون قد وصل
            console.log('تم الإرسال بنجاح!');
            showResults(maxTrait);
        }).catch(error => {
            console.error('Error!', error.message);
            showResults(maxTrait);
        });
    });

    // 4. Show Result
    function showResults(maxTrait) {
        emailGateSection.classList.remove('active');
        emailGateSection.classList.add('hidden');
        
        // Set content based on winner
        switch(maxTrait) {
            case 'cozy':
                resultTitle.textContent = "The Cozy Bunny Creator";
                resultDescription.textContent = "You love creating heartwarming, rustic plushies that bring comfort. Your focus is on soft textures and adorable, simple designs perfect for gifts or snuggles.";
                resultImage.src = images.cozy;
                break;
            case 'premium':
                resultTitle.textContent = "The Premium Plush Designer";
                resultDescription.textContent = "You have an eye for luxury and detail. You prefer working with high-end fabrics, satin ribbons, and creating boutique-quality collectibles that stand out.";
                resultImage.src = images.premium;
                break;
            case 'sellable':
                resultTitle.textContent = "The Sellable Bunny Builder";
                resultDescription.textContent = "You are business-minded! You know what people love and how to create adorable, repeatable patterns that sell out fast at craft fairs and online shops.";
                resultImage.src = images.sellable;
                break;
            case 'playful':
                resultTitle.textContent = "The Playful Plush Artist";
                resultDescription.textContent = "You love experimenting with colors, expressions, and fun accessories. Your bunnies are always unique, bursting with personality and charm.";
                resultImage.src = images.playful;
                break;
            default:
                resultTitle.textContent = "The Cozy Bunny Creator";
                resultDescription.textContent = "You love creating heartwarming, rustic plushies that bring comfort.";
                resultImage.src = images.cozy;
        }

        resultsSection.classList.remove('hidden');
        resultsSection.classList.add('active');
    }
});
