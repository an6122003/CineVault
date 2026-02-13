# Use official Node.js runtime as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (if any)
RUN npm install --production || true

# Copy all application files including Assets folder
COPY . .

# Expose port (Cloud Run will override this with PORT env var)
EXPOSE 8080

# Start the server
CMD ["node", "server.cjs"]
