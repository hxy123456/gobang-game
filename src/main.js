// 五子棋游戏主入口文件
import './style.css'
import {
  createBoard,
  placePiece,
  switchPlayer,
  checkWin,
  checkDraw,
  getPlayerName,
  BOARD_SIZE,
  EMPTY,
  BLACK,
  WHITE
} from './game.js'

// 棋盘绘制参数
const CELL_SIZE = 36;    // 每格间距（像素）
const PADDING = 24;      // 棋盘边距（像素）
const PIECE_RADIUS = 15; // 棋子半径（像素）

// 画布尺寸计算：边距 + 格数 × 格间距
const canvasSize = PADDING * 2 + (BOARD_SIZE - 1) * CELL_SIZE;

// 获取画布元素并设置尺寸
const canvas = document.getElementById('board-canvas');
canvas.width = canvasSize;
canvas.height = canvasSize;
const ctx = canvas.getContext('2d');

// 获取界面元素
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart-btn');
const blackCard = document.getElementById('black-card');
const whiteCard = document.getElementById('white-card');
const blackStatus = document.getElementById('black-status');
const whiteStatus = document.getElementById('white-status');
const moveCountEl = document.getElementById('move-count');

// 游戏状态变量
let board = createBoard();       // 当前棋盘状态
let currentPlayer = BLACK;       // 当前落子方
let gameOver = false;            // 游戏是否结束
let lastMove = null;             // 最后一步落子位置
let moveCount = 0;               // 当前步数

// 绘制棋盘网格线 — 水墨风格
function drawBoard() {
  // 清空画布
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // 棋盘背景：仿木纹渐变
  const bgGrad = ctx.createLinearGradient(0, 0, canvasSize, canvasSize);
  bgGrad.addColorStop(0, '#d4a843');
  bgGrad.addColorStop(0.5, '#c99a3a');
  bgGrad.addColorStop(1, '#d4a843');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  // 添加微妙木纹纹理效果
  ctx.strokeStyle = 'rgba(92, 61, 26, 0.06)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < canvasSize; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i + Math.sin(i * 0.1) * 2);
    ctx.lineTo(canvasSize, i + Math.cos(i * 0.08) * 2);
    ctx.stroke();
  }

  // 设置网格线样式 — 深墨色
  ctx.strokeStyle = '#5c3d1a';
  ctx.lineWidth = 1;

  // 绘制横线和竖线
  for (let i = 0; i < BOARD_SIZE; i++) {
    const pos = PADDING + i * CELL_SIZE;

    // 绘制横线
    ctx.beginPath();
    ctx.moveTo(PADDING, pos);
    ctx.lineTo(PADDING + (BOARD_SIZE - 1) * CELL_SIZE, pos);
    ctx.stroke();

    // 绘制竖线
    ctx.beginPath();
    ctx.moveTo(pos, PADDING);
    ctx.lineTo(pos, PADDING + (BOARD_SIZE - 1) * CELL_SIZE);
    ctx.stroke();
  }

  // 绘制棋盘上的五个星位标记点
  const starPoints = [
    [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
  ];
  for (const [r, c] of starPoints) {
    const x = PADDING + c * CELL_SIZE;
    const y = PADDING + r * CELL_SIZE;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#5c3d1a';
    ctx.fill();
  }
}

// 绘制单个棋子 — 增加光泽效果
function drawPiece(row, col, player) {
  const x = PADDING + col * CELL_SIZE;
  const y = PADDING + row * CELL_SIZE;

  // 棋子阴影
  ctx.beginPath();
  ctx.arc(x + 1.5, y + 1.5, PIECE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(26, 26, 46, 0.25)';
  ctx.fill();

  // 棋子主体
  ctx.beginPath();
  ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);

  if (player === BLACK) {
    // 黑子：径向渐变，模拟光泽
    const grad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, PIECE_RADIUS);
    grad.addColorStop(0, '#444');
    grad.addColorStop(1, '#000');
    ctx.fillStyle = grad;
    ctx.fill();
  } else {
    // 白子：径向渐变，模拟光泽
    const grad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, PIECE_RADIUS);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(1, '#ddd');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}

// 绘制最后一步落子的标记 — 朱砂色圆点
function drawLastMoveMarker() {
  if (!lastMove) return;
  const { row, col } = lastMove;
  const x = PADDING + col * CELL_SIZE;
  const y = PADDING + row * CELL_SIZE;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#c0392b';
  ctx.fill();
}

// 完整绘制棋盘和所有棋子
function render() {
  drawBoard();
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== EMPTY) {
        drawPiece(r, c, board[r][c]);
      }
    }
  }
  drawLastMoveMarker();
}

// 更新状态提示文字
function updateStatus(text, isWin = false) {
  statusEl.textContent = text;
  statusEl.className = isWin ? 'status-bar win' : 'status-bar';
}

// 更新玩家卡片活跃状态
function updatePlayerCards() {
  // 黑方卡片：当前为黑方时高亮
  if (currentPlayer === BLACK && !gameOver) {
    blackCard.classList.add('active');
    whiteCard.classList.remove('active');
    blackStatus.textContent = '思考中...';
    whiteStatus.textContent = '等待';
  } else if (currentPlayer === WHITE && !gameOver) {
    // 白方卡片：当前为白方时高亮
    whiteCard.classList.add('active');
    blackCard.classList.remove('active');
    whiteStatus.textContent = '思考中...';
    blackStatus.textContent = '等待';
  }
}

// 更新步数显示
function updateMoveCount() {
  moveCountEl.textContent = moveCount;
}

// 处理鼠标点击事件，实现落子逻辑
function handleClick(e) {
  if (gameOver) return;

  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  // 将像素坐标转换为棋盘行列索引
  const col = Math.round((clickX - PADDING) / CELL_SIZE);
  const row = Math.round((clickY - PADDING) / CELL_SIZE);

  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;

  const newBoard = placePiece(board, row, col, currentPlayer);
  if (!newBoard) return;

  board = newBoard;
  lastMove = { row, col };
  moveCount++;

  // 检查是否有玩家获胜
  const winner = checkWin(board, row, col);
  if (winner) {
    gameOver = true;
    render();
    updateStatus(`${getPlayerName(winner)}获胜！`, true);
    // 获胜时更新卡片状态
    if (winner === BLACK) {
      blackCard.classList.add('active');
      whiteCard.classList.remove('active');
      blackStatus.textContent = '胜！';
      whiteStatus.textContent = '败';
    } else {
      whiteCard.classList.add('active');
      blackCard.classList.remove('active');
      whiteStatus.textContent = '胜！';
      blackStatus.textContent = '败';
    }
    updateMoveCount();
    return;
  }

  // 检查是否平局
  if (checkDraw(board)) {
    gameOver = true;
    render();
    updateStatus('平局！', true);
    blackStatus.textContent = '平';
    whiteStatus.textContent = '平';
    updateMoveCount();
    return;
  }

  // 切换到下一个玩家
  currentPlayer = switchPlayer(currentPlayer);
  render();
  updateStatus(`${getPlayerName(currentPlayer)}落子`);
  updatePlayerCards();
  updateMoveCount();
}

// 重新开始游戏，重置所有状态
function restartGame() {
  board = createBoard();
  currentPlayer = BLACK;
  gameOver = false;
  lastMove = null;
  moveCount = 0;
  render();
  updateStatus('黑方落子');
  updatePlayerCards();
  updateMoveCount();
}

// 绑定画布点击事件
canvas.addEventListener('click', handleClick);
// 绑定重新开始按钮事件
restartBtn.addEventListener('click', restartGame);

// 初始化界面
render();
updatePlayerCards();
updateMoveCount();