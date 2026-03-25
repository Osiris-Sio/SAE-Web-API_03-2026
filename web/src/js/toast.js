/**
 * Gestionnaire interactif pour fermer les toasts au clic
 */
document.addEventListener('click', function(e) {
    if (e.target && e.target.classList.contains('closebtn')) {
        const article = e.target.closest('article');
        if (article) {
            article.style.opacity = '0';
            article.style.transform = 'translateX(100px)';
            setTimeout(() => {
                article.remove();
            }, 300);
        }
    }
});
