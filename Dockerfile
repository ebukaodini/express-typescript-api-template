# Use Node.js LTS version
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Enable and install pnpm
RUN corepack enable pnpm && corepack install -g pnpm@latest

# Copy package files
COPY package.json ./

# Install dependencies
RUN pnpm install --config.platform=linux --config.architecture=x64

# Copy source code
COPY . .

# Generate Prisma client
RUN pnpm prisma:generate

# Build the application
RUN pnpm build

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=60s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["pnpm", "docker:dev"]
