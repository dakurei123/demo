# Docker Setup Guide

This project includes Docker configuration to run the application with MySQL database.

## Prerequisites

- Docker installed on your system
- Docker Compose installed

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Build and start all services (MySQL + Application)
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 2. Access the Application

- **Application**: http://localhost:8080
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **MySQL**: localhost:3306

### 3. Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes database data)
docker-compose down -v
```

## Docker Compose Services

### MySQL Service
- **Image**: mysql:8.0
- **Port**: 3306
- **Database**: medical_db
- **Root Password**: rootpassword
- **User**: medical_user
- **Password**: medical_password
- **Data Persistence**: Stored in `mysql_data` volume

### Application Service
- **Port**: 8080
- **Depends on**: MySQL service
- **Auto-restart**: Enabled

## Environment Variables

The application uses environment variables from `docker-compose.yml`:

- `SPRING_DATASOURCE_URL`: MySQL connection URL
- `SPRING_DATASOURCE_USERNAME`: Database username
- `SPRING_DATASOURCE_PASSWORD`: Database password
- `SPRING_JPA_HIBERNATE_DDL_AUTO`: Set to `update` for automatic schema updates

## Manual Docker Commands

### Build Docker Image Only

```bash
docker build -t medical-app:latest .
```

### Run MySQL Container Only

```bash
docker run -d \
  --name medical_mysql \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=medical_db \
  -p 3306:3306 \
  mysql:8.0
```

### Run Application Container Only

```bash
docker run -d \
  --name medical_app \
  -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:mysql://host.docker.internal:3306/medical_db \
  -e SPRING_DATASOURCE_USERNAME=root \
  -e SPRING_DATASOURCE_PASSWORD=rootpassword \
  medical-app:latest
```

## Troubleshooting

### Check Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs app
docker-compose logs mysql

# Follow logs
docker-compose logs -f app
```

### Check Container Status

```bash
docker-compose ps
```

### Access MySQL Container

```bash
# Enter MySQL container
docker exec -it medical_mysql bash

# Connect to MySQL
mysql -u root -prootpassword medical_db
```

### Rebuild After Code Changes

```bash
# Rebuild and restart
docker-compose up --build -d

# Or rebuild specific service
docker-compose build app
docker-compose up -d app
```

## Database Connection from Host

If you want to connect to MySQL from your host machine:

- **Host**: localhost
- **Port**: 3306
- **Username**: root
- **Password**: rootpassword
- **Database**: medical_db

## Notes

- Database data persists in Docker volume `mysql_data`
- The application waits for MySQL to be healthy before starting
- JPA will automatically create tables on first run
- All API endpoints are available at http://localhost:8080/api/*

