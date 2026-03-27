FROM php:8.3-apache

# Installation des dépendances système nécessaires à PostgreSQL et Composer
RUN apt-get update \
    && apt-get install -y libpq-dev zip unzip git \
    && docker-php-ext-install pdo pdo_pgsql \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Copie de l'outil Composer depuis l'image officielle
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Le code est monté en volume dans docker-compose pour le dev, 
# mais copié ici pour la portabilité de l'image.
COPY ./src /var/www/html

EXPOSE 80

CMD ["apache2-foreground"]