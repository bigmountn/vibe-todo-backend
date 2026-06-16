require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const todoRouter = require('./routers/todos');

const app = express();
const PORT = process.env.PORT || 6867;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://localhost:27017/todo-backend';

app.use(cors({
  origin: '*'
}));
app.use(express.json());
app.use('/todos', todoRouter);

app.get('/', (req, res) => {
  res.json({ message: 'todo-backend is running' });
});

function listen(port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      if (error.code === 'EADDRINUSE') {
        reject(
          new Error(
            `포트 ${port}번이 이미 사용 중입니다. 다른 터미널에서 실행 중인 서버를 종료(Ctrl+C)한 뒤 다시 시도하세요.`
          )
        );
      } else {
        reject(error);
      }
    };

    const server = app.listen(port);
    server.once('error', onError);
    server.once('listening', () => {
      server.removeListener('error', onError);
      resolve(server);
    });
  });
}

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('몽고디비 연결 성공');

    await listen(PORT);
    console.log(`서버가 ${PORT}번 포트에서 실행중입니다.`);
  } catch (error) {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
