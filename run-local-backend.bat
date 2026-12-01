@echo off
echo ==============================================================================
echo [ReCall AI] Starting Local Backend (Spring Boot 3.3.5 on http://localhost:8080)
echo ==============================================================================
cd /d "%~dp0backend"
mvn spring-boot:run -DskipTests -T 1C
pause
