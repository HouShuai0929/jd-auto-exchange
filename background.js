const URL1 = "https://m-sep.jd.com/Settlement?businessGroup=7007&businessType=118502&activityId=1421003&skuId=100228358274&sourceCode=liebiaoye";
const URL2 = "https://m-sep.jd.com/Settlement?businessGroup=7001&businessType=118501&activityId=1421003&skuId=100228358274&sourceCode=liebiaoye";

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "start") {
        const hour = message.hour;
        const minute = message.minute;

        // 创建第一个标签页
        chrome.tabs.create({ url: URL1 });

        // 1秒后创建第二个标签页，并向其content.js发送参数
        setTimeout(() => {
            chrome.tabs.create({ url: URL2 }, (tab) => {
                setTimeout(() => {
                    // 向指定标签页的content.js发送时间参数（新增：传递倒计时参数）
                    chrome.tabs.sendMessage(tab.id, {
                        action: "executeTask",
                        hour: hour,
                        minute: minute
                    }, (response) => {
                        if (chrome.runtime.lastError) {
                            console.log("发送消息失败（可能content.js未加载）：", chrome.runtime.lastError);
                        } else {
                            console.log("content.js已接收指令：", response);
                        }
                    });
                }, 1500);
            });
        }, 1500);
    }
});