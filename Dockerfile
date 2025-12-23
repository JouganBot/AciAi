# AciAi Bot Dockerfile
# Build: docker build -t aciai-bot .
# Run: docker run -d --name aciai-bot -v $(pwd)/session:/app/session aciai-bot

FROM node:18-alpine

# Install dependencies
RUN apk add --no-cache \
    ffmpeg \
    imagemagick \
    git \
    python3 \
    make \
    g++

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install npm dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy app files
COPY . .

# Create necessary directories
RUN mkdir -p session database backups temp logs

# Set permissions
RUN chmod +x start.sh 2>/dev/null || true

# Expose port (optional, for future features)
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "console.log('healthy')" || exit 1

# Environment variables (can be overridden)
ENV NODE_ENV=production
ENV TZ=Asia/Jakarta

# Start bot
CMD ["node", "index.js"]