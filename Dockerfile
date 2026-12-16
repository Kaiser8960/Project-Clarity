# Production Dockerfile for Project Clarity on Railway
# Includes GraphicsMagick + Ghostscript so pdf2pic + Tesseract.js scanned-PDF OCR works live.
FROM node:20-bookworm-slim

# Install OS binaries required by pdf2pic (GraphicsMagick + Ghostscript) and TLS certs
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    graphicsmagick \
    ghostscript \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies cleanly using lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source (includes eng.traineddata for offline Tesseract OCR)
COPY . .

# Accept Railway public build-time env vars so Next.js inlines them into client bundles
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js production bundle
RUN npm run build

ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"

EXPOSE 3000

# Railway injects $PORT dynamically at runtime
CMD ["sh", "-c", "npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
