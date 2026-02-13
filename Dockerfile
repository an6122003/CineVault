# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies for build)
RUN npm install

# Copy source code
COPY . .

# Build the app with Vite
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy built files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/Assets ./Assets
COPY --from=builder /app/manifest.json ./manifest.json
COPY --from=builder /app/sw.js ./sw.js
COPY --from=builder /app/server.cjs ./server.cjs

# Expose port
EXPOSE 8080

# Start the server
CMD ["node", "server.cjs"]
