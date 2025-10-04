// Chess Game Logic
class ChessGame {
    constructor() {
        this.board = [
            ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
            ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
            ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
        ];
        
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.kingPositions = { white: [7, 4], black: [0, 4] };
        this.lastMove = null;
        
        this.pieceTypes = {
            '♔': 'king-white', '♕': 'queen-white', '♖': 'rook-white', 
            '♗': 'bishop-white', '♘': 'knight-white', '♙': 'pawn-white',
            '♚': 'king-black', '♛': 'queen-black', '♜': 'rook-black', 
            '♝': 'bishop-black', '♞': 'knight-black', '♟': 'pawn-black'
        };
        
        this.whitePieces = ['♔', '♕', '♖', '♗', '♘', '♙'];
        this.blackPieces = ['♚', '♛', '♜', '♝', '♞', '♟'];
        
        this.initializeBoard();
        this.updateGameStatus();
    }
    
    initializeBoard() {
        const chessboard = document.getElementById('chessboard');
        chessboard.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `chess-square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = 'chess-piece';
                    pieceElement.textContent = piece;
                    pieceElement.draggable = true;
                    square.appendChild(pieceElement);
                }
                
                // Add event listeners
                square.addEventListener('click', (e) => this.handleSquareClick(e));
                square.addEventListener('dragstart', (e) => this.handleDragStart(e));
                square.addEventListener('dragover', (e) => this.handleDragOver(e));
                square.addEventListener('drop', (e) => this.handleDrop(e));
                square.addEventListener('dragend', (e) => this.handleDragEnd(e));
                
                chessboard.appendChild(square);
            }
        }
    }
    
    handleSquareClick(e) {
        if (this.gameOver) return;
        
        const square = e.currentTarget;
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const piece = this.board[row][col];
        
        if (this.selectedSquare) {
            // Try to move piece
            const fromRow = this.selectedSquare.row;
            const fromCol = this.selectedSquare.col;
            
            if (this.isValidMove(fromRow, fromCol, row, col)) {
                this.makeMove(fromRow, fromCol, row, col);
                this.clearSelection();
            } else {
                this.clearSelection();
                if (piece && this.isPieceOwnedByCurrentPlayer(piece)) {
                    this.selectSquare(row, col);
                }
            }
        } else {
            // Select piece if it belongs to current player
            if (piece && this.isPieceOwnedByCurrentPlayer(piece)) {
                this.selectSquare(row, col);
            }
        }
    }
    
    handleDragStart(e) {
        if (this.gameOver) return;
        
        const square = e.target.closest('.chess-square');
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const piece = this.board[row][col];
        
        if (!piece || !this.isPieceOwnedByCurrentPlayer(piece)) {
            e.preventDefault();
            return;
        }
        
        this.selectSquare(row, col);
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `${row},${col}`);
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        e.currentTarget.classList.add('drag-over');
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        if (this.gameOver || !this.selectedSquare) return;
        
        const square = e.currentTarget;
        const toRow = parseInt(square.dataset.row);
        const toCol = parseInt(square.dataset.col);
        const fromRow = this.selectedSquare.row;
        const fromCol = this.selectedSquare.col;
        
        if (this.isValidMove(fromRow, fromCol, toRow, toCol)) {
            this.makeMove(fromRow, fromCol, toRow, toCol);
        }
        
        this.clearSelection();
    }
    
    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    }
    
    selectSquare(row, col) {
        this.clearSelection();
        this.selectedSquare = { row, col };
        
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        square.classList.add('selected');
        
        this.highlightValidMoves(row, col);
    }
    
    clearSelection() {
        document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        document.querySelectorAll('.valid-move').forEach(el => el.classList.remove('valid-move'));
        this.selectedSquare = null;
    }
    
    highlightValidMoves(fromRow, fromCol) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.isValidMove(fromRow, fromCol, row, col)) {
                    const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    square.classList.add('valid-move');
                    if (this.board[row][col]) {
                        square.classList.add('has-piece');
                    }
                }
            }
        }
    }
    
    isPieceOwnedByCurrentPlayer(piece) {
        if (this.currentPlayer === 'white') {
            return this.whitePieces.includes(piece);
        } else {
            return this.blackPieces.includes(piece);
        }
    }
    
    isValidMove(fromRow, fromCol, toRow, toCol) {
        if (fromRow === toRow && fromCol === toCol) return false;
        if (toRow < 0 || toRow >= 8 || toCol < 0 || toCol >= 8) return false;
        
        const piece = this.board[fromRow][fromCol];
        const targetPiece = this.board[toRow][toCol];
        
        if (!piece) return false;
        if (targetPiece && this.isPieceOwnedByCurrentPlayer(targetPiece)) return false;
        
        if (!this.isPieceValidMove(piece, fromRow, fromCol, toRow, toCol)) return false;
        
        // Check if move would put own king in check
        return !this.wouldMoveExposeKing(fromRow, fromCol, toRow, toCol);
    }
    
    isPieceValidMove(piece, fromRow, fromCol, toRow, toCol) {
        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;
        const absRowDiff = Math.abs(rowDiff);
        const absColDiff = Math.abs(colDiff);
        
        switch (piece) {
            case '♙': // White pawn
                if (colDiff === 0) {
                    if (rowDiff === -1 && !this.board[toRow][toCol]) return true;
                    if (fromRow === 6 && rowDiff === -2 && !this.board[toRow][toCol]) return true;
                } else if (absColDiff === 1 && rowDiff === -1 && this.board[toRow][toCol]) {
                    return true;
                }
                return false;
                
            case '♟': // Black pawn
                if (colDiff === 0) {
                    if (rowDiff === 1 && !this.board[toRow][toCol]) return true;
                    if (fromRow === 1 && rowDiff === 2 && !this.board[toRow][toCol]) return true;
                } else if (absColDiff === 1 && rowDiff === 1 && this.board[toRow][toCol]) {
                    return true;
                }
                return false;
                
            case '♖': case '♜': // Rook
                if (rowDiff === 0 || colDiff === 0) {
                    return this.isPathClear(fromRow, fromCol, toRow, toCol);
                }
                return false;
                
            case '♗': case '♝': // Bishop
                if (absRowDiff === absColDiff) {
                    return this.isPathClear(fromRow, fromCol, toRow, toCol);
                }
                return false;
                
            case '♕': case '♛': // Queen
                if (rowDiff === 0 || colDiff === 0 || absRowDiff === absColDiff) {
                    return this.isPathClear(fromRow, fromCol, toRow, toCol);
                }
                return false;
                
            case '♘': case '♞': // Knight
                return (absRowDiff === 2 && absColDiff === 1) || (absRowDiff === 1 && absColDiff === 2);
                
            case '♔': case '♚': // King
                return absRowDiff <= 1 && absColDiff <= 1;
        }
        return false;
    }
    
    isPathClear(fromRow, fromCol, toRow, toCol) {
        const rowStep = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
        const colStep = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;
        
        let currentRow = fromRow + rowStep;
        let currentCol = fromCol + colStep;
        
        while (currentRow !== toRow || currentCol !== toCol) {
            if (this.board[currentRow][currentCol]) return false;
            currentRow += rowStep;
            currentCol += colStep;
        }
        
        return true;
    }
    
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        // Handle captured piece
        if (capturedPiece) {
            const capturedColor = this.blackPieces.includes(capturedPiece) ? 'black' : 'white';
            this.capturedPieces[capturedColor].push(capturedPiece);
            this.updateCapturedPieces();
        }
        
        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = '';
        
        // Update king position
        if (piece === '♔') this.kingPositions.white = [toRow, toCol];
        if (piece === '♚') this.kingPositions.black = [toRow, toCol];
        
        // Handle pawn promotion
        if ((piece === '♙' && toRow === 0) || (piece === '♟' && toRow === 7)) {
            const promotedPiece = piece === '♙' ? '♕' : '♛';
            this.board[toRow][toCol] = promotedPiece;
        }
        
        // Record move
        this.lastMove = { fromRow, fromCol, toRow, toCol, piece, capturedPiece };
        this.addToMoveHistory(fromRow, fromCol, toRow, toCol, piece, capturedPiece);
        
        // Switch players
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        // Update board display
        this.initializeBoard();
        this.updateGameStatus();
        
        // Check for game over
        this.checkGameOver();
    }
    
    wouldMoveExposeKing(fromRow, fromCol, toRow, toCol) {
        // Make temporary move
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = '';
        
        // Update king position temporarily if moving king
        let originalKingPos;
        if (movingPiece === '♔') {
            originalKingPos = [...this.kingPositions.white];
            this.kingPositions.white = [toRow, toCol];
        } else if (movingPiece === '♚') {
            originalKingPos = [...this.kingPositions.black];
            this.kingPositions.black = [toRow, toCol];
        }
        
        const inCheck = this.isKingInCheck(this.currentPlayer);
        
        // Restore board
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;
        
        // Restore king position
        if (originalKingPos) {
            if (movingPiece === '♔') {
                this.kingPositions.white = originalKingPos;
            } else if (movingPiece === '♚') {
                this.kingPositions.black = originalKingPos;
            }
        }
        
        return inCheck;
    }
    
    isKingInCheck(color) {
        const kingPos = this.kingPositions[color];
        const enemyColor = color === 'white' ? 'black' : 'white';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && this.isPieceColor(piece, enemyColor)) {
                    if (this.isPieceValidMove(piece, row, col, kingPos[0], kingPos[1])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    isPieceColor(piece, color) {
        if (color === 'white') {
            return this.whitePieces.includes(piece);
        } else {
            return this.blackPieces.includes(piece);
        }
    }
    
    checkGameOver() {
        const hasValidMoves = this.hasValidMoves(this.currentPlayer);
        const inCheck = this.isKingInCheck(this.currentPlayer);
        
        if (!hasValidMoves) {
            this.gameOver = true;
            if (inCheck) {
                const winner = this.currentPlayer === 'white' ? 'Black' : 'White';
                this.showGameMessage(`Checkmate! ${winner} wins!`, 'checkmate');
            } else {
                this.showGameMessage('Stalemate! Game is a draw.', 'stalemate');
            }
        } else if (inCheck) {
            this.showGameMessage(`${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} king is in check!`, 'check');
        }
    }
    
    hasValidMoves(color) {
        for (let fromRow = 0; fromRow < 8; fromRow++) {
            for (let fromCol = 0; fromCol < 8; fromCol++) {
                const piece = this.board[fromRow][fromCol];
                if (piece && this.isPieceColor(piece, color)) {
                    for (let toRow = 0; toRow < 8; toRow++) {
                        for (let toCol = 0; toCol < 8; toCol++) {
                            if (this.isValidMove(fromRow, fromCol, toRow, toCol)) {
                                return true;
                            }
                        }
                    }
                }
            }
        }
        return false;
    }
    
    addToMoveHistory(fromRow, fromCol, toRow, toCol, piece, capturedPiece) {
        const fromNotation = this.getSquareNotation(fromRow, fromCol);
        const toNotation = this.getSquareNotation(toRow, toCol);
        const moveNotation = `${piece}${fromNotation}-${toNotation}${capturedPiece ? 'x' + capturedPiece : ''}`;
        
        this.moveHistory.push({
            moveNumber: Math.ceil((this.moveHistory.length + 1) / 2),
            player: this.currentPlayer,
            notation: moveNotation,
            from: fromNotation,
            to: toNotation
        });
        
        this.updateMoveHistory();
    }
    
    getSquareNotation(row, col) {
        return String.fromCharCode(97 + col) + (8 - row);
    }
    
    updateMoveHistory() {
        const historyElement = document.getElementById('move-history');
        if (this.moveHistory.length === 0) {
            historyElement.innerHTML = '<div class="no-moves">No moves yet</div>';
            return;
        }
        
        historyElement.innerHTML = '';
        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const moveItem = document.createElement('div');
            moveItem.className = 'move-item';
            
            const moveNumber = Math.ceil((i + 1) / 2);
            const whiteMove = this.moveHistory[i];
            const blackMove = this.moveHistory[i + 1];
            
            moveItem.innerHTML = `
                <span class="move-number">${moveNumber}.</span>
                <span>${whiteMove.from}-${whiteMove.to}</span>
                ${blackMove ? `<span>${blackMove.from}-${blackMove.to}</span>` : ''}
            `;
            
            historyElement.appendChild(moveItem);
        }
        
        historyElement.scrollTop = historyElement.scrollHeight;
    }
    
    updateCapturedPieces() {
        const capturedWhiteElement = document.getElementById('captured-white');
        const capturedBlackElement = document.getElementById('captured-black');
        
        capturedWhiteElement.innerHTML = this.capturedPieces.white
            .map(piece => `<span class="captured-piece">${piece}</span>`)
            .join('');
            
        capturedBlackElement.innerHTML = this.capturedPieces.black
            .map(piece => `<span class="captured-piece">${piece}</span>`)
            .join('');
    }
    
    updateGameStatus() {
        const currentPlayerElement = document.getElementById('current-player');
        currentPlayerElement.textContent = this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1);
        
        if (!this.gameOver && !this.isKingInCheck(this.currentPlayer)) {
            this.showGameMessage(`${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} to move`, 'info');
        }
    }
    
    showGameMessage(message, type = 'info') {
        const messageElement = document.getElementById('game-message');
        messageElement.textContent = message;
        messageElement.className = `status status--${type}`;
    }
    
    resetGame() {
        this.board = [
            ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
            ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
            ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
        ];
        
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.kingPositions = { white: [7, 4], black: [0, 4] };
        this.lastMove = null;
        
        this.initializeBoard();
        this.updateGameStatus();
        this.updateMoveHistory();
        this.updateCapturedPieces();
        this.clearSelection();
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const game = new ChessGame();
    
    // Reset game button
    document.getElementById('reset-game').addEventListener('click', () => {
        game.resetGame();
    });
});