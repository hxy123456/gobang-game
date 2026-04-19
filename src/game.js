// 五子棋游戏核心逻辑模块

// 棋盘尺寸常量
export const BOARD_SIZE = 15;

// 空位、黑子、白子的状态值
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

// 棋盘类型：二维数组，值为EMPTY/BLACK/WHITE
/** @typedef {(0|1|2)[][]} Board */
/** @typedef {0|1|2} Piece */

// 初始化棋盘，创建15×15的二维数组
/** @returns {Board} */
export function createBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => EMPTY)
  );
}

// 在指定位置落子，返回新的棋盘状态
/**
 * @param {Board} board
 * @param {number} row
 * @param {number} col
 * @param {Piece} player
 * @returns {Board|null}
 */
export function placePiece(board, row, col, player) {
  if (board[row][col] !== EMPTY) {
    return null;
  }
  const newBoard = board.map(r => [...r]);
  newBoard[row][col] = player;
  return newBoard;
}

// 切换当前玩家
/** @param {Piece} currentPlayer @returns {Piece} */
export function switchPlayer(currentPlayer) {
  return currentPlayer === BLACK ? WHITE : BLACK;
}

// 检查是否有五子连珠，返回获胜玩家或null
/**
 * @param {Board} board
 * @param {number} row
 * @param {number} col
 * @returns {Piece|null}
 */
export function checkWin(board, row, col) {
  const piece = board[row][col];
  if (piece === EMPTY) return null;

  const directions = [
    [0, 1],  // 水平方向
    [1, 0],  // 垂直方向
    [1, 1],  // 左上到右下斜线
    [1, -1], // 右上到左下斜线
  ];

  for (const [dr, dc] of directions) {
    let count = 1;
    for (let i = 1; i < 5; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE || board[r][c] !== piece) break;
      count++;
    }
    for (let i = 1; i < 5; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE || board[r][c] !== piece) break;
      count++;
    }
    if (count >= 5) return piece;
  }

  return null;
}

// 检查棋盘是否已满（平局判定）— 使用步数计数器优化
/**
 * @param {Board} board
 * @param {number} moveCount
 * @returns {boolean}
 */
export function checkDraw(board, moveCount) {
  return moveCount === BOARD_SIZE * BOARD_SIZE;
}

// 获取玩家名称
/** @param {Piece} player @returns {string} */
export function getPlayerName(player) {
  return player === BLACK ? '黑方' : '白方';
}