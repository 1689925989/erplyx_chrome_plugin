/********************
 * 1. 样式定义（优先加载）
 ********************/
const style = document.createElement('style');
style.textContent = `
.black-bee-capture-btn {
    position: absolute;
    background: #4285f4;
    color: white;
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    z-index: 999999;
    display: none;
    font-family: "Microsoft YaHei", sans-serif;
    pointer-events: auto;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    transition: opacity 0.2s, transform 0.2s;
}
.black-bee-highlight {
    outline: 2px solid #4285f4 !important;
    position: relative;
    transition: outline 0.2s;
}
`;
document.head.appendChild(style);


/********************
 * 2. 全局变量声明
 ********************/
const captureBtn = document.createElement('div');
captureBtn.className = 'black-bee-capture-btn';
captureBtn.textContent = '采集';
document.body.appendChild(captureBtn);

let currentHoveredElement = null;
let isMouseOverButton = false;

/********************
 * 3. 核心功能函数
 ********************/
// 获取元素链接
function getElementLink(element) {
    try {
        return element.href || 
               element.querySelector('a')?.href || 
               element.dataset.href || 
               '未找到链接';
    } catch (e) {
        console.error('获取链接失败:', e);
        return '链接解析错误';
    }
}

// 重置高亮状态
function resetHighlight() {
    if (currentHoveredElement) {
        currentHoveredElement.classList.remove('black-bee-highlight');
    }
    currentHoveredElement = null;
    captureBtn.style.display = 'none';
}

// 更新按钮位置（左上角）
function updateCaptureButton(element) {
    const rect = element.getBoundingClientRect();
    captureBtn.style.display = 'block';
    captureBtn.style.top = `${rect.top + window.scrollY + 5}px`;
    captureBtn.style.left = `${rect.left + window.scrollX + 5}px`;
    captureBtn.dataset.url = getElementLink(element);
}

// 鼠标移动处理
function handleMouseMove(e) {
    if (!e.target || isMouseOverButton) return;
    
    // 查找图片元素
    let imgElement = e.target.tagName === 'IMG' ? e.target : e.target.closest('img');
    if (!imgElement) {
        if (currentHoveredElement) resetHighlight();
        return;
    }

    // 查找容器元素
    const container = imgElement.closest('a') || imgElement.parentElement;
    if (!container) return;

    // 更新高亮和按钮
    if (container !== currentHoveredElement) {
        resetHighlight();
        currentHoveredElement = container;
        container.classList.add('black-bee-highlight');
        updateCaptureButton(container);
    }
}

/********************
 * 4. 事件处理函数
 ********************/
// 按钮鼠标事件
captureBtn.addEventListener('mouseenter', () => {
    isMouseOverButton = true;
});

captureBtn.addEventListener('mouseleave', () => {
    isMouseOverButton = false;
    // 立即检查鼠标是否还在目标元素上
    const hovered = document.elementFromPoint(
        parseFloat(captureBtn.style.left) + 10,
        parseFloat(captureBtn.style.top) + 10
    );
    if (hovered && currentHoveredElement && currentHoveredElement.contains(hovered)) {
        currentHoveredElement.classList.add('black-bee-highlight');
        captureBtn.style.display = 'block';
    } else {
        resetHighlight();
    }
});

// 按钮点击事件
captureBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const url = captureBtn.dataset.url;
    if (url && url !== '未找到链接') {
        alert(`已采集链接:\n${url}`);
    }
    resetHighlight();
});

// 处理点击穿透
document.addEventListener('click', (e) => {
    if (!captureBtn.style.display || captureBtn.style.display === 'none') return;
    
    const btnRect = captureBtn.getBoundingClientRect();
    if (e.clientX >= btnRect.left && 
        e.clientX <= btnRect.right &&
        e.clientY >= btnRect.top && 
        e.clientY <= btnRect.bottom) {
        const url = captureBtn.dataset.url;
        if (url && url !== '未找到链接') {
            alert(`已采集链接:\n${url}`);
        }
        resetHighlight();
    }
});

/********************
 * 5. 初始化设置
 ********************/
// 鼠标移动监听
document.addEventListener('mousemove', handleMouseMove);

// 动态内容处理
const observer = new MutationObserver(() => {
    document.addEventListener('mousemove', handleMouseMove);
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});