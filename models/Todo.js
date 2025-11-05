// 할 일(Todo) 컬렉션의 스키마와 모델을 정의합니다.
const mongoose = require('mongoose');

// title: 할 일 내용, completed: 완료 여부, timestamps: 생성/수정 시각 자동 관리
const TodoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high'],
      default: 'normal',
      index: true,
    },
    urgency: {
      type: String,
      enum: ['low', 'normal', 'urgent'],
      default: 'normal',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Todo', TodoSchema);


