# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package file
COPY package.json ./

# Use yarn to avoid npm v8+ dependency hoisting bugs with react-scripts
RUN yarn install --network-timeout 100000

# Copy source code
COPY . .

# Build the application
RUN yarn build


# Stage 2: Production
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/build /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]