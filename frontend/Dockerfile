FROM shuofangsuliaocailiaopeifang-backend:latest AS builder

WORKDIR /app

ENV NODE_VERSION_DIR=/opt/nodejs
ENV PATH=/opt/nodejs/bin:$PATH

COPY .cache/node-v20.19.4-linux-x64.tar.gz /tmp/node.tar.gz
RUN tar -xzf /tmp/node.tar.gz -C /opt && mv /opt/node-v20.19.4-linux-x64 /opt/nodejs && rm -f /tmp/node.tar.gz

COPY frontend/package*.json ./
RUN npm config set registry https://registry.npmmirror.com && npm ci

COPY frontend ./
RUN npm run build

FROM sumengkejiwurenzhuangbeizhinengkongzhi-frontend:latest

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
