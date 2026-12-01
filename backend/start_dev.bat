@echo off
echo Demarrage du serveur Django QuickSales (local SQLite)...
cd /d "%~dp0"
call venv\Scripts\activate.bat
echo OK: Environnement virtuel active
REM Dev local: SQLite. DATABASE_URL reste dans .env pour sync/prod.
set USE_LOCAL_SQLITE=True
set DEBUG=True
echo Mode: USE_LOCAL_SQLITE=True (rapide). Prod = Supabase via DATABASE_URL.
echo Demarrage du serveur sur localhost:8000...
echo Le proxy Vite redirigera les requetes /api vers ce serveur
python -u manage.py runserver 127.0.0.1:8000
pause
