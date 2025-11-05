// 애플리케이션 엔트리: 서버 구성 및 DB 연결을 담당합니다.
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const todosRouter = require('./routers/todos');

// 서버 포트와 MongoDB 연결 문자열을 정의합니다.
const PORT = 5000;
const MONGO_URI = process.env.MONG_URI || 'mongodb://127.0.0.1:27017/todo';

const app = express();
// CORS를 활성화하여 프론트엔드에서 API 요청을 허용합니다.
app.use(cors());
// JSON 본문을 파싱하도록 설정합니다.
app.use(express.json());
// 정적 파일(프론트엔드) 서빙을 설정합니다.
app.use(express.static(path.join(__dirname, 'public')));

async function start() {
  try {
    // MongoDB 연결 (성공 시 콘솔에 안내 출력)
    await mongoose.connect(MONGO_URI);
    console.log('연결성공');

    // 간단한 헬스 체크 엔드포인트
    app.get('/', (req, res) => {
      res.status(200).json({ status: 'ok', message: 'server running', port: PORT });
    });

    // /todos 하위 경로에 할 일 라우터를 마운트합니다.
    app.use('/todos', todosRouter);

    // 서버 시작
    const server = app.listen(PORT, () => {
      console.log(`[server] listening on http://localhost:${PORT}`);
    });

    // 안전한 종료(CTRL+C 등) 시 DB 및 서버를 정리합니다.
    const shutdown = async () => {
      try {
        await mongoose.connection.close();
        await server.close?.();
      } finally {
        process.exit(0);
      }
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('MongoDB 연결 실패:', err.message);
    process.exit(1);
  }
}

start();


