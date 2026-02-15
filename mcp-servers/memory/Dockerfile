FROM python:3.11-slim

WORKDIR /app

# Create memory storage directory
RUN mkdir -p /data/memory

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy server code
COPY server.py .

# Environment variables
ENV PYTHONUNBUFFERED=1
ENV PORT=3000
ENV AGENTPIT_MEMORY_PATH=/data/memory

# Volume for persistent memory
VOLUME ["/data/memory"]

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:3000/health')"

EXPOSE 3000

CMD ["python", "server.py"]
