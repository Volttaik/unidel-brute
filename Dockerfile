# Use Node.js 22 LTS (built-in node:sqlite, no native compilation needed)
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Create data and logs directories
RUN mkdir -p data logs

# Expose port
EXPOSE 8080

# Start the application
CMD ["npm", "start"]