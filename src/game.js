// 五子棋游戏核心逻辑模块

// 棋盘尺寸常量
export const BOARD_SIZE = 15;

// 空位、黑子、白子的状态值
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

// 初始化棋盘，创建15×15的二维数组
export function createBoard() {
  // 使用Array.from创建二维数组，初始值为空位
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => EMPTY)
  );
}

// 在指定位置落子，返回新的棋盘状态
export function placePiece(board, row, col, player) {
  // 如果该位置已有棋子，则不允许落子
  if (board[row][col] !== EMPTY) {
    return null;
  }
  // 创建棋盘副本，避免直接修改原数组
  const newBoard = board.map(r => [...r]);
  // 在指定位置放置当前玩家的棋子
  newBoard[row][col] = player;
  return newBoard;
}

// 切换当前玩家，黑方落子后切换为白方，反之亦然
export function switchPlayer(currentPlayer) {
  return currentPlayer === BLACK ? WHITE : BLACK;
}

// 检查是否有五子连珠，返回获胜玩家或null
export function checkWin(board, row, col) {
  // 当前位置的棋子类型
  const piece = board[row][col];
  // 如果位置为空，无需检查
  if (piece === EMPTY) return null;

  // 四个方向的增量：水平、垂直、左斜、右斜
  const directions = [
    [0, 1],  // 水平方向
    [1, 0],  // 垂直方向
    [1, 1],  // 左上到右下斜线
    [1, -1], // 右上到左下斜线
  ];

  // 遍历每个方向，检查是否形成五子连珠
  for (const [dr, dc] of directions) {
    // 连续相同棋子的计数，起始为1（包含当前位置）
    let count = 1;

    // 正方向延伸，统计连续棋子数
    for (let i = 1; i < 5; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      // 超出棋盘边界或棋子不同则停止
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE || board[r][c] !== piece) break;
      count++;
    }

    // 反方向延伸，统计连续棋子数
    for (let i = 1; i < 5; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      // 超出棋盘边界或棋子不同则停止
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE || board[r][c] !== piece) break;
      count++;
    }

    // 如果连续棋子数达到5，则判定获胜
    if (count >= 5) return piece;
  }

  return null;
}

// 检查棋盘是否已满（平局判定）
export function checkDraw(board) {
  // 遍历棋盘，如果还有空位则未平局
  for (const row of board) {
    for (const cell of row) {
      if (cell === EMPTY) return false;
    }
  }
  return true;
}

// 获取玩家名称，用于界面显示
export function getPlayerName(player) {
  return player === BLACK ? '黑方' : '白方';
}