// 微信机器人入口文件
const { Wechaty, ScanStatus, log } = require('wechaty');
const { PuppetWeChat4u } = require('wechaty-puppet-wechat4u');

// 你的机器人名称
const BOT_NAME = '微信小助手';

// 创建机器人实例，使用 wechat4u 协议（免费开源）
const bot = new Wechaty({
  name: 'wechat-bot',
  puppet: new PuppetWeChat4u(),
});

// 机器人配置
const CONFIG = {
  // 自动回复配置
  autoReply: true,
  // 回复消息配置
  replies: {
    '你好': '你好！我是微信小助手 👋',
    'hello': 'Hello! I\'m your WeChat bot 👋',
    '你是谁': '我是一个微信机器人，可以帮你自动回复消息 😊',
    '在吗': '在的！有什么可以帮你的吗？',
  },
  // 关键词回复（模糊匹配）
  keywordReplies: {
    '天气': '抱歉，我暂时无法查询天气信息 🌍',
    '新闻': '抱歉，我暂时无法获取新闻 📰',
  }
};

// 监听扫描二维码事件
bot.on('scan', (qrcode, status) => {
  if (status === ScanStatus.Waiting || status === ScanStatus.Timeout) {
    // 生成二维码图片链接（可在浏览器打开扫描）
    const qrcodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrcode)}`;
    console.log('========== 微信登录二维码 ==========');
    console.log('请使用微信扫描以下二维码登录:');
    console.log(qrcodeImageUrl);
    console.log('=====================================');
    console.log('二维码字符串:', qrcode);
    console.log('=====================================');
  }
});

// 监听登录事件
bot.on('login', user => {
  console.log(`✅ 机器人已启动: ${user.name()}`);
});

// 监听消息事件
bot.on('message', async msg => {
  // 忽略自己发送的消息
  if (msg.self()) return;

  const contact = msg.talker();
  const room = msg.room();
  const text = msg.text();
  const type = msg.type();

  // 打印收到的消息
  console.log(`收到消息 - 来自: ${contact.name()}`);
  console.log(`内容: ${text}`);
  console.log(`类型: ${type}`);
  console.log('---');

  // 只处理文本消息
  if (type !== bot.Message.Type.Text) {
    return;
  }

  // 发送者名称
  const senderName = contact.name();

  // 是否在群聊中
  const isRoom = !!room;
  let replyText = '';

  // 1. 精确匹配回复
  for (const [key, value] of Object.entries(CONFIG.replies)) {
    if (text.includes(key)) {
      replyText = value;
      break;
    }
  }

  // 2. 关键词模糊匹配
  if (!replyText) {
    for (const [key, value] of Object.entries(CONFIG.keywordReplies)) {
      if (text.includes(key)) {
        replyText = value;
        break;
      }
    }
  }

  // 3. 默认回复
  if (!replyText && CONFIG.autoReply) {
    replyText = `收到你的消息: "${text}"\n\n我正在学习更多回复 😊`;
  }

  // 发送回复
  if (replyText) {
    try {
      if (isRoom) {
        // 群聊中回复，@发送者
        await msg.say(replyText);
      } else {
        // 个人消息直接回复
        await msg.say(replyText);
      }
      console.log(`已回复: ${replyText}`);
    } catch (e) {
      console.error('回复失败:', e);
    }
  }
});

// 监听错误事件
bot.on('error', async error => {
  console.error('❌ 机器人出错:', error);
});

// 启动机器人
bot.start().then(() => {
  console.log('🤖 微信机器人已启动...');
  console.log('请扫描二维码登录微信');
}).catch(err => {
  console.error('启动失败:', err);
});

// 优雅退出
process.on('SIGINT', async () => {
  console.log('\n正在停止机器人...');
  await bot.stop();
  process.exit(0);
});
