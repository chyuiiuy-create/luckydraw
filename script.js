// 輪盤配置
let items = ['獎項一', '獎項二'];
let isSpinning = false;
let currentRotation = 0;

// DOM 元素
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spinButton');
const resultText = document.getElementById('result');
const itemsList = document.getElementById('itemsList');
const addItemBtn = document.getElementById('addItem');
const removeItemBtn = document.getElementById('removeItem');

// 設置畫布大小
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    drawWheel();
}

// 繪製輪盤
function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30; // 留空間給三角形指針
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (items.length === 0) return;
    
    const anglePerItem = (2 * Math.PI) / items.length;
    
    // 定義顏色陣列
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
        '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
        '#F8B739', '#6C5CE7', '#A29BFE', '#FD79A8'
    ];
    
    // 繪製每個扇形
    items.forEach((item, index) => {
        const startAngle = index * anglePerItem + currentRotation;
        const endAngle = (index + 1) * anglePerItem + currentRotation;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();
        
        // 繪製邊框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 繪製文字
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + anglePerItem / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.min(20, radius / 8)}px Microsoft JhengHei`;
        
        // 計算文字位置（在扇形中間，距離中心約60%的位置）
        const textRadius = radius * 0.6;
        ctx.fillText(item, textRadius, 0);
        ctx.restore();
    });
    
    // 繪製紅色等腰三角形指針（12點鐘方向）
    drawPointer(centerX, centerY, radius);
}

// 繪製指針
function drawPointer(centerX, centerY, radius) {
    const pointerHeight = 30;
    const pointerWidth = 20;
    
    ctx.save();
    ctx.beginPath();
    // 三角形頂點指向輪盤
    ctx.moveTo(centerX, centerY - radius - 5); // 頂點（靠近輪盤）
    ctx.lineTo(centerX - pointerWidth / 2, centerY - radius - 5 - pointerHeight); // 左上角
    ctx.lineTo(centerX + pointerWidth / 2, centerY - radius - 5 - pointerHeight); // 右上角
    ctx.closePath();
    
    ctx.fillStyle = '#FF0000';
    ctx.fill();
    
    // 添加邊框
    ctx.strokeStyle = '#CC0000';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
}

// 旋轉輪盤
function spin() {
    if (isSpinning || items.length < 2) return;
    
    isSpinning = true;
    spinButton.disabled = true;
    resultText.textContent = '旋轉中...';
    
    // 隨機選擇一個項目
    const selectedIndex = Math.floor(Math.random() * items.length);
    const selectedItem = items[selectedIndex];
    
    // 計算目標角度（選中的項目應該在頂部）
    const anglePerItem = (2 * Math.PI) / items.length;
    const targetAngle = 2 * Math.PI - (selectedIndex * anglePerItem + anglePerItem / 2) + Math.PI / 2;
    
    // 添加多圈旋轉效果（至少5圈）
    const spins = 5 + Math.random() * 3;
    const totalRotation = currentRotation + (spins * 2 * Math.PI) + targetAngle;
    
    // 動畫參數
    const duration = 3000; // 3秒
    const startTime = Date.now();
    const startRotation = currentRotation;
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // 使用緩動函數（ease-out）
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = startRotation + (totalRotation - startRotation) * easeOut;
        
        drawWheel();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // 動畫結束
            currentRotation = totalRotation;
            drawWheel();
            resultText.textContent = selectedItem;
            isSpinning = false;
            spinButton.disabled = false;
        }
    }
    
    animate();
}

// 增加項目
function addItem() {
    const newIndex = items.length + 1;
    items.push(`獎項${newIndex}`);
    updateItemsList();
    drawWheel();
    updateButtons();
}

// 減少項目
function removeItem() {
    if (items.length <= 2) return;
    items.pop();
    updateItemsList();
    drawWheel();
    updateButtons();
}

// 更新項目列表顯示
function updateItemsList() {
    itemsList.innerHTML = '';
    items.forEach((item, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'item-input-wrapper';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'item-input';
        input.placeholder = '輸入獎勵名稱';
        input.value = item;
        
        input.addEventListener('input', (e) => {
            items[index] = e.target.value || `獎項${index + 1}`;
            drawWheel();
        });
        
        wrapper.appendChild(input);
        itemsList.appendChild(wrapper);
    });
}

// 更新按鈕狀態
function updateButtons() {
    removeItemBtn.disabled = items.length <= 2;
}

// 事件監聽
spinButton.addEventListener('click', spin);
addItemBtn.addEventListener('click', addItem);
removeItemBtn.addEventListener('click', removeItem);

// 初始化
window.addEventListener('resize', resizeCanvas);
updateItemsList(); // 初始化輸入框並綁定事件
resizeCanvas();
updateButtons();

