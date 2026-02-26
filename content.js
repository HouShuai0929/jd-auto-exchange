let countdownInterval = null; // 计时器实例
let targetHour = 10; // 默认小时
let targetMinute = 0; // 默认分钟

// 监听来自background.js的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "executeTask") {
        targetHour = message.hour;
        targetMinute = message.minute;
        console.log("content.js接收参数，时间为：", targetHour, targetMinute);
        
        // 1. 创建悬浮计时器（显示在网页上）
        createCountdownElement();
        // 2. 启动倒计时更新
        startCountdown();
        // 3. 执行核心业务逻辑
        executeCoreLogic(targetHour, targetMinute);
        
        // 回复后台：已开始执行
        sendResponse({ status: "success", msg: "任务已启动，计时器已显示" });
    }
});

// 1. 在目标网页创建悬浮计时器元素
function createCountdownElement() {
    
    const oldCountdown = document.getElementById("jd-auto-countdown");
    if (oldCountdown) {
        oldCountdown.remove();
    }

    // 创建计时器元素（悬浮在页面右上角）
    const countdownEl = document.createElement("div");
    countdownEl.id = "jd-auto-countdown";
    countdownEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #e64340;
        color: white;
        padding: 10px 15px;
        border-radius: 8px;
        font-size: 16px;
        font-weight: bold;
        z-index: 99999999; /* 置顶显示，避免被遮挡 */
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        font-family: Arial, sans-serif;
    `;
    countdownEl.innerText = "距离兑换还有 0时0分0秒";

    // 添加到网页body中
    document.body.appendChild(countdownEl);
}

// 2. 启动倒计时更新
function startCountdown() {
    // 清空旧计时器
    clearInterval(countdownInterval);
    
    // 立即更新一次
    updateCountdown();
    
    // 1秒更新一次
    countdownInterval = setInterval(updateCountdown, 1000);
}

// 3. 更新倒计时显示
function updateCountdown() {
    const now = new Date();
    let target = new Date();
    target.setHours(targetHour, targetMinute, 0, 0);

    // 如果当前时间已过目标时间，设为次日
    if (now > target) {
        target.setDate(target.getDate() + 1);
    }

    // 计算时间差（毫秒）
    let diff = target - now;
    if (diff < 0) diff = 0;

    // 转换为 时/分/秒
    let h = Math.floor(diff / 3600000);
    let m = Math.floor((diff % 3600000) / 60000);
    let s = Math.floor((diff % 60000) / 1000);

    // 更新网页上的计时器显示
    const countdownEl = document.getElementById("jd-auto-countdown");
    if (countdownEl) {
        countdownEl.innerText = `距离兑换还有 ${h}时${m}分${s}秒`;
    }
    console.log(`距离兑换还有 ${h}时${m}分${s}秒`);
}

// 4. 原有的核心业务逻辑（按钮点击等）
function executeCoreLogic(hours, minutes) {
    const ButtonText1 = "提交订单";
    const ButtonText2 = "确定兑换";

    // 通用按钮检测&点击函数
    function detectAndActivateClick(buttonText) {
        // 移除遮罩层（避免遮挡按钮）
        ['.mask', '.overlay', '.modal-mask', '.loading-mask'].forEach(selector => {
            document.querySelectorAll(selector).forEach(mask => mask.remove());
        });

        // 遍历所有可能包含按钮文本的元素
        const elements = document.querySelectorAll('span, button, div, a, input, label');
        for (const elem of elements) {
            if (elem.textContent.trim() === buttonText) {
                console.log(`✅ 检测到「${buttonText}」按钮，执行点击`);
                
                // 确保按钮可见、可点击
                elem.scrollIntoView({ behavior: 'instant' });
                elem.focus();
                elem.removeAttribute('disabled');
                elem.style.pointerEvents = 'auto';

                // 模拟完整的鼠标点击流程（兼容Vue/React）
                ['mouseenter', 'mousedown', 'mouseup'].forEach(eventType => {
                    elem.dispatchEvent(new MouseEvent(eventType, { 
                        bubbles: true, 
                        view: window, 
                        button: 0 
                    }));
                });

                // 兼容Vue/React框架的点击事件
                if (window.Vue && elem.__vue__) {
                    elem.__vue__.$emit('click');
                }
                if (window.React) {
                    elem.dispatchEvent(new Event('click', { bubbles: true }));
                }

                // 最终点击
                elem.click();
                return true;
            }
        }
        return false;
    }

    // 封装两个按钮的点击函数
    function detectAndActivateClick1() {
        return detectAndActivateClick(ButtonText1);
    }
    function detectAndActivateClick2() {
        return detectAndActivateClick(ButtonText2);
    }

    // 计算距离目标时间（当日/次日指定时分）的毫秒数
    function getTimeToTarget() {
        const now = new Date();
        const targetTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
        // 如果当前时间已过目标时间，设为明天
        if (now > targetTime) {
            targetTime.setDate(targetTime.getDate() + 1);
        }
        return targetTime - now;
    }

    // 定时任务：到指定时间执行按钮点击
    function scheduleDailyTask() {
        const delay = getTimeToTarget();
        console.log(`🔍 定时任务已安排，将在 ${new Date(Date.now() + delay).toLocaleString()} 执行`);
        
        setTimeout(() => {
            console.log("⏰ 时间到达，执行「确定兑换」按钮点击");
            detectAndActivateClick2();
        }, delay);
    }

    // ===== 执行逻辑 =====
    // 监听DOM变化（确保页面元素加载完成）
    const observer = new MutationObserver(() => {
        // 可在此补充：DOM变化时的额外检测逻辑
    });
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });

    // 500ms后执行「提交订单」按钮点击
    setTimeout(() => {
        detectAndActivateClick1();
    }, 500);

    // 启动定时任务
    scheduleDailyTask();
}