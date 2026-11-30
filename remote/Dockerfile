FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt && python -m playwright install --with-deps chromium
COPY . ./remote
ENV HOST=0.0.0.0
CMD ["python", "remote/server.py"]
