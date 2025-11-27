# АС «КИД» - Система контроля исполнительской дисциплины

Backend часть системы управления задачами и расчета рейтинга сотрудников (БРС).

## Технологический стек

- **Java 17**
- **Spring Boot 3.2.0**
- **Spring Security** (JWT аутентификация)
- **Spring Data JPA**
- **PostgreSQL**
- **Liquibase** (миграции базы данных)
- **Maven**

## Требования

- Java 17 или выше
- Maven 3.6+
- PostgreSQL 12+

## Установка и запуск

### 1. Настройка базы данных

Создайте базу данных PostgreSQL:

```sql
CREATE DATABASE kid_db;
```

**Важно:** Миграции Liquibase выполнятся автоматически при первом запуске приложения и создадут все необходимые таблицы.

### 2. Настройка конфигурации

Отредактируйте файл `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/kid_db
    username: postgres
    password: postgres  # Замените на ваш пароль
  liquibase:
    change-log: classpath:db/changelog/db.changelog-master.xml
    enabled: true
```

### 3. Сборка проекта

```bash
mvn clean install
```

### 4. Запуск приложения

```bash
mvn spring-boot:run
```

Или скомпилированный JAR:

```bash
java -jar target/kid-system-1.0.0.jar
```

Приложение будет доступно по адресу: `http://localhost:8080`

**Swagger UI** будет доступен по адресу: `http://localhost:8080/swagger-ui.html`

**OpenAPI JSON** будет доступен по адресу: `http://localhost:8080/v3/api-docs`

## API Endpoints

### Аутентификация

- `POST /api/auth/register` - Регистрация нового пользователя
- `POST /api/auth/login` - Вход в систему

### Пользователи

- `GET /api/users/me` - Получить данные текущего пользователя
- `GET /api/users` - Список сотрудников
- `POST /api/users` - Создать сотрудника (Админ)
- `GET /api/users/{id}/brs-history` - История начислений БРС

### Группы

- `GET /api/groups` - Получить иерархию отделов
- `POST /api/groups` - Создать новый отдел/группу

### Проекты

- `GET /api/projects` - Список проектов пользователя
- `POST /api/projects` - Создать проект
- `PUT /api/projects/{id}` - Редактировать проект

### Задачи

- `GET /api/tasks` - Список задач (фильтры: projectId, assigneeId, status)
- `GET /api/tasks/{id}` - Детали задачи
- `POST /api/tasks` - Создать задачу
- `PATCH /api/tasks/{id}/status` - Изменить статус задачи
- `POST /api/tasks/{id}/execution-cards` - Добавить карточку исполнения
- `POST /api/tasks/{id}/rate` - Оценить задачу и выставить БРС

### Отчеты

- `GET /api/reports/performance` - Отчет по исполнительской дисциплине

## Структура проекта

```
src/main/java/ru/kid/
├── controller/          # REST контроллеры
├── dto/                # Data Transfer Objects
├── exception/          # Обработчики исключений
├── mapper/             # Мапперы Entity -> DTO
├── model/              # Entity классы (JPA)
├── repository/         # Репозитории (Spring Data JPA)
├── security/           # Spring Security конфигурация
└── service/            # Бизнес-логика

src/main/resources/
├── application.yml     # Конфигурация приложения
└── db/
    └── changelog/      # Liquibase миграции
        ├── db.changelog-master.xml
        └── changes/
            └── 001-initial-schema.xml
```

## Аутентификация

API использует JWT токены. После успешной регистрации через `/api/auth/register` или входа через `/api/auth/login`, используйте полученный токен в заголовке запросов:

```
Authorization: Bearer <token>
```

### Регистрация пользователя

Для регистрации нового пользователя отправьте POST запрос на `/api/auth/register`:

```json
{
  "username": "user123",
  "password": "password123",
  "fullName": "Иванов Иван Иванович",
  "position": "Разработчик",
  "groupId": 1,
  "quarterlyMinBrs": 100
}
```

После успешной регистрации вернется JWT токен, который можно использовать для авторизованных запросов.

## Swagger/OpenAPI документация

Проект включает автоматически генерируемую документацию API через Swagger/OpenAPI:

- **Swagger UI**: `http://localhost:8080/swagger-ui.html` - интерактивная документация API
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs` - JSON схема API

В Swagger UI можно:
- Просматривать все доступные endpoints
- Тестировать API напрямую из браузера
- Видеть примеры запросов и ответов
- Авторизоваться через JWT токен

## Миграции базы данных

Проект использует **Liquibase** для управления миграциями базы данных. Все изменения схемы БД хранятся в файлах миграций в `src/main/resources/db/changelog/`.

### Структура миграций

- `db.changelog-master.xml` - главный файл changelog
- `changes/001-initial-schema.xml` - начальная схема БД со всеми таблицами

### Выполнение миграций

Миграции выполняются автоматически при запуске приложения. Если нужно выполнить миграции вручную:

```bash
mvn liquibase:update
```

### Создание новых миграций

Для создания новой миграции:

1. Создайте новый файл в `src/main/resources/db/changelog/changes/`
2. Добавьте `<include>` в `db.changelog-master.xml`

Пример:

```xml
<!-- В db.changelog-master.xml -->
<include file="db/changelog/changes/002-add-new-column.xml"/>
```

## Особенности реализации

1. **Автоматический расчет БРС**: При оценке задачи системой автоматически рассчитываются баллы на основе дедлайна и результата выполнения.

2. **Статусы задач**: 
   - NEW (Новое)
   - DISCUSSION (В обсуждении)
   - IN_PROGRESS (В процессе)
   - CLOSED (Закрыто)

3. **Результаты выполнения**:
   - COMPLETED (Выполнено)
   - COMPLETED_LATE (Выполнено не в срок)
   - NOT_COMPLETED (Не выполнено)

4. **Иерархия отделов**: Поддержка вложенных групп через parentGroupId.

5. **Миграции БД**: Все изменения схемы БД версионируются через Liquibase.

## Docker

Проект включает Docker-конфигурацию для простого развертывания.

### Запуск с Docker Compose

**Важно:** Если у вас уже запущен локальный PostgreSQL на порту 5432, Docker использует порт **5433** для внешнего доступа к БД (внутри Docker-сети используется стандартный порт 5432).

Запустить все сервисы (приложение + PostgreSQL):

```bash
docker-compose up -d
```

Остановить все сервисы:

```bash
docker-compose down
```

**Примечание:** Для подключения к PostgreSQL извне Docker используйте порт `5433` вместо `5432`.

Остановить и удалить volumes (БД будет очищена):

```bash
docker-compose down -v
```

Просмотр логов:

```bash
docker-compose logs -f app
docker-compose logs -f postgres
```

### Пересборка образа

После изменений в коде:

```bash
docker-compose build app
docker-compose up -d
```

Или пересобрать и запустить за один раз:

```bash
docker-compose up -d --build
```

### Отдельная сборка Docker образа

```bash
docker build -t kid-system:1.0.0 .
```

### Использование только PostgreSQL для разработки

Если нужно использовать только PostgreSQL в Docker, а приложение запускать локально:

```bash
docker-compose -f docker-compose.dev.yml up -d
```

Приложение подключится к базе по адресу `localhost:5432`.

### Переменные окружения

Основные переменные окружения для настройки:

- `SPRING_DATASOURCE_URL` - URL подключения к БД
- `SPRING_DATASOURCE_USERNAME` - Имя пользователя БД
- `SPRING_DATASOURCE_PASSWORD` - Пароль БД
- `JWT_SECRET` - Секретный ключ для JWT токенов
- `JWT_EXPIRATION` - Время жизни токена в миллисекундах
- `SPRING_LIQUIBASE_ENABLED` - Включить/выключить Liquibase (true/false)

## Разработка

### Форматирование кода

Проект использует стандартный стиль кодирования Java. Рекомендуется использовать Lombok для уменьшения boilerplate кода.

### Тестирование

Для запуска тестов:

```bash
mvn test
```

## Лицензия

Внутренний проект.

