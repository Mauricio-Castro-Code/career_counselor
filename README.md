# 🎓 Orientador Vocacional IA (Vocational Chat AI)

Un sistema conversacional impulsado por Inteligencia Artificial que actúa como un orientador vocacional experto. A través de una entrevista dinámica e interactiva, evalúa los intereses, habilidades, valores y estilo de trabajo del usuario para generar un reporte final con recomendaciones de carreras profesionales.

## 🚀 Características Principales

- **Entrevista Dinámica:** En lugar de un formulario aburrido, la IA realiza preguntas paso a paso adaptándose a las respuestas del usuario.
- **Análisis Estructurado:** Evalúa 6 etapas clave de manera conversacional (Intereses, Habilidades, Valores, Estilo de trabajo, Preferencias académicas y Contexto).
- **Reporte Personalizado:** Al finalizar, genera un reporte detallado con carreras recomendadas, justificación del perfil, habilidades clave y carreras alternativas.
- **Arquitectura Desacoplada:** Backend robusto y asíncrono en Python separado de un frontend ligero e interactivo.

## 🛠️ Tecnologías Utilizadas

**Backend:**
- [Python 3.x](https://www.python.org/)
- [FastAPI](https://fastapi.tiangolo.com/) (Framework web rápido y moderno)
- [Uvicorn](https://www.uvicorn.org/) (Servidor ASGI)
- [OpenAI API](https://platform.openai.com/) (Motor de Inteligencia Artificial)

**Frontend:**
- Vanilla JavaScript
- HTML5 & CSS3

## ⚙️ Requisitos Previos

- Python 3.8 o superior
- Una clave de API válida de OpenAI (`OPENAI_API_KEY`)

## 🚀 Instalación y Ejecución

### 1. Clonar el repositorio
```bash
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
cd TU_REPOSITORIO
```

### 2. Configurar el Backend
Abre una terminal y navega a la carpeta `Backend`:
```bash
cd Backend
python -m venv venv
source venv/bin/activate  # En Windows usa: venv\Scripts\activate
pip install -r requirements.txt # Asegúrate de tener FastAPI, Uvicorn, OpenAI, etc.
```
Crea un archivo `.env` en la carpeta `Backend` con tu clave de OpenAI:
```env
OPENAI_API_KEY=tu_clave_aqui
OPENAI_MODEL=gpt-4o-mini
```
Inicia el servidor backend:
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Configurar el Frontend
Abre una nueva terminal, navega a la carpeta `Frontend` e inicia un servidor estático:
```bash
cd Frontend
python -m http.server 5500 --bind 127.0.0.1
```
Finalmente, abre tu navegador y visita: `http://127.0.0.1:5500`
