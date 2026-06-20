# server/Dockerfile
# Build Stage
FROM node:20-alpine AS builder

# Enable corepack for pnpm
RUN corepack enable && corepack prepare pnpm@latest-9 --activate

WORKDIR /app

# Copy package management files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./

# Copy the server application and minimal packages
COPY server ./server
COPY packages ./packages

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build TypeScript to JavaScript in /dist
RUN pnpm turbo run build --filter=server

# Production Stage
FROM node:20-alpine AS runner

RUN corepack enable && corepack prepare pnpm@latest-9 --activate

WORKDIR /app
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/server/package.json ./server/
COPY --from=builder /app/packages ./packages

# Install ONLY production dependencies in the workspace
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# Copy pm2 config and built assets from builder
COPY server/ecosystem.config.js ./
COPY --from=builder /app/server/dist ./dist

# PM2 requires pm2-runtime for Docker containers to keep them alive
RUN pnpm add -g pm2

EXPOSE 5001

# Start server using PM2 cluster mode
CMD ["pm2-runtime", "ecosystem.config.js", "--env", "production"]