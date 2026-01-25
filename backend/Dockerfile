FROM node:22-alpine

WORKDIR /app

# Copy package files first
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies strictly
RUN npm ci

# Generate Prisma Client
RUN npx prisma generate

# Copy source
COPY . .

# Expose port (must match your app port)
EXPOSE 3001

# Start command
CMD ["npm", "start"]
