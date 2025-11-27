# Docker Guide - АС «КИД»

Руководство по использованию Docker для запуска системы.

## Быстрый старт

### 1. Запуск всей системы (приложение + PostgreSQL)

```bash
docker-compose up -d
```

Приложение будет доступно по адресу: `http://localhost:8080`

### 2. Проверка статуса

```bash
docker-compose ps
```

### 3. Просмотр логов

Логи приложения:
```bash
docker-compose logs -f app
```

Логи базы данных:
```bash
docker-compose logs -f postgres
```

Все логи:
```bash
docker-compose logs -f
```

### 4. Остановка

```bash
docker-compose down
```

Остановка с удалением volumes (БД будет очищена):
```bash
docker-compose down -v
```

## Структура Docker-конфигурации

### Dockerfile

Многоэтапная сборка:
1. **Сборка**: Использует `maven:3.9-eclipse-temurin-17` для компиляции проекта
2. **Запуск**: Использует минимальный образ `eclipse-temurin:17-jre-alpine` для выполнения

### docker-compose.yml

Содержит два сервиса:

1. **postgres** - PostgreSQL 15
   - Порт: 5432
   - База данных: kid_db
   - Пользователь: postgres
   - Пароль: postgres
   - Healthcheck настроен для контроля готовности БД

2. **app** - Spring Boot приложение
   - Порт: 8080
   - Ожидает запуска PostgreSQL (depends_on с condition: service_healthy)
   - Автоматически выполняет миграции Liquibase при старте

### docker-compose.dev.yml

Для локальной разработки - запускает только PostgreSQL, приложение запускается локально.

```bash
docker-compose -f docker-compose.dev.yml up -d
```

## Настройка переменных окружения

Вы можете переопределить настройки через переменные окружения или создать файл `.env`:

```env
# .env
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/kid_db
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your_password
JWT_SECRET=your_secret_key_here
JWT_EXPIRATION=86400000
```

Использование файла `.env`:
```bash
docker-compose --env-file .env up -d
```

## Пересборка образа

После изменений в коде:

```bash
docker-compose build app
docker-compose up -d
```

Или одной командой:
```bash
docker-compose up -d --build
```

## Отдельная работа с контейнерами

### Вход в контейнер приложения

```bash
docker exec -it kid-app sh
```

### Вход в контейнер PostgreSQL

```bash
docker exec -it kid-postgres psql -U postgres -d kid_db
```

### Просмотр логов конкретного контейнера

```bash
docker logs kid-app
docker logs kid-postgres
```

## Резервное копирование базы данных

### Создание бэкапа

```bash
docker exec kid-postgres pg_dump -U postgres kid_db > backup.sql
```

### Восстановление из бэкапа

```bash
docker exec -i kid-postgres psql -U postgres kid_db < backup.sql
```

## Очистка

### Удаление всех контейнеров и volumes

```bash
docker-compose down -v
```

### Удаление образов

```bash
docker rmi kid-system_app
docker rmi postgres:15-alpine
```

### Полная очистка (все неиспользуемые ресурсы)

```bash
docker system prune -a --volumes
```

**Внимание:** Эта команда удалит все неиспользуемые контейнеры, образы и volumes.

## Устранение проблем

### Проблема: Приложение не запускается

1. Проверьте, что PostgreSQL запущен и здоров:
```bash
docker-compose ps
docker-compose logs postgres
```

2. Проверьте логи приложения:
```bash
docker-compose logs app
```

### Проблема: Ошибка подключения к БД

1. Убедитесь, что используется правильный хост:
   - В Docker Compose: `postgres` (имя сервиса)
   - Локально: `localhost`

2. Проверьте переменные окружения:
```bash
docker exec kid-app env | grep SPRING_DATASOURCE
```

### Проблема: Порты заняты

Измените порты в `docker-compose.yml`:

```yaml
services:
  postgres:
    ports:
      - "5433:5432"  # Внешний:Внутренний
  app:
    ports:
      - "8081:8080"
```

### Проблема: Миграции не выполняются

1. Проверьте логи приложения на ошибки Liquibase
2. Убедитесь, что `SPRING_LIQUIBASE_ENABLED=true`
3. Проверьте путь к changelog файлу

## Production настройки

Для production окружения рекомендуется:

1. **Изменить пароли БД** в `docker-compose.yml`
2. **Использовать secrets** для чувствительных данных
3. **Настроить volumes** для персистентного хранения
4. **Использовать reverse proxy** (nginx) перед приложением
5. **Настроить мониторинг** и логирование

Пример production конфигурации:

```yaml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/postgres_password
    secrets:
      - postgres_password
  
  app:
    secrets:
      - jwt_secret
      - db_password

secrets:
  postgres_password:
    file: ./secrets/postgres_password.txt
  jwt_secret:
    file: ./secrets/jwt_secret.txt
  db_password:
    file: ./secrets/db_password.txt
```

## Полезные команды

```bash
# Просмотр использования ресурсов
docker stats

# Проверка сети
docker network inspect kid-network

# Просмотр volumes
docker volume ls

# Просмотр детальной информации о контейнере
docker inspect kid-app
```

