let targetHour = 10;
let targetMinute = 0;

// 向background.js发送指令
function openPagesAndInject() {
    chrome.runtime.sendMessage({
        action: "start",
        hour: targetHour,
        minute: targetMinute
    }, (response) => {
        if (chrome.runtime.lastError) {
            alert("发送指令失败，请检查后台脚本是否正常！");
            console.error(chrome.runtime.lastError);
        }
    });
}

// 页面加载完成后绑定按钮事件
document.addEventListener('DOMContentLoaded', () => {
    // 自动兑换按钮（10:00）
    document.getElementById("autoBtn").onclick = () => {
        targetHour = 10;
        targetMinute = 0;
        openPagesAndInject();
    };

    // 自定义时间兑换按钮
    document.getElementById("testBtn").onclick = () => {
        const h = parseInt(document.getElementById("hour").value);
        const m = parseInt(document.getElementById("minute").value);

        // 校验输入合法性
        if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
            alert("请输入正确的时间（小时：0-23，分钟：0-59）");
            return;
        }

        targetHour = h;
        targetMinute = m;
        openPagesAndInject();
    };
});