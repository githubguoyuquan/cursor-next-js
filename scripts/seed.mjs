import pg from "pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const { Client } = pg;

const DB_URL =
  "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable";

const client = new Client({ connectionString: DB_URL });

// ── 数据池 ────────────────────────────────────────────────────────────────────

const NAMES = [
  "Alice Chen", "Bob Wang", "Carol Liu", "David Zhang", "Eva Li",
  "Frank Wu", "Grace Xu", "Henry Zhou", "Iris Sun", "Jack Yang",
];

// 使用 10 张本地真实的 JPG 作为头像
const AVATARS = Array.from({ length: 10 }, (_, i) => `/uploads/images/uniq-avatar-${i + 1}.jpg`);

// 使用 80 张本地真实的 JPG 作为封面
const COVER_IMAGES = Array.from({ length: 80 }, (_, i) => `/uploads/images/uniq-cover-${i + 1}.jpg`);

const TITLES = [
  "探索云南大理的古城风光", "深度游云南泸沽湖：人神共居的仙境",
  "杭州西湖四季美景摄影指南", "成都美食地图：不得不打卡的50家餐厅",
  "北京胡同文化漫游记", "上海外滩夜景拍摄技巧分享",
  "西藏拉萨朝圣之旅", "新疆喀纳斯秋景：人间天堂",
  "黄山云海摄影实战攻略", "桂林山水间的骑行探险",
  "React 18 新特性全解析", "Next.js App Router 最佳实践",
  "TypeScript 高级技巧：条件类型与映射类型", "Rust 入门：系统编程的未来",
  "Docker + Kubernetes 生产部署实战", "GraphQL vs REST API 深度对比",
  "微前端架构设计与落地经验", "性能优化：从 Core Web Vitals 到实践",
  "AI 时代的前端开发：Copilot 提效指南", "设计系统建设：从零到一的完整流程",
  "每天5分钟冥想：改变我一年的习惯", "断食16+8：我减掉20斤的真实经历",
  "跑步入门：零基础到半马的12周计划", "居家健身：无器械增肌训练指南",
  "睡眠优化：告别失眠的科学方法", "读书笔记：《思考，快与慢》精华提炼",
  "GTD 时间管理法实践心得", "如何建立自己的知识管理体系",
  "摄影入门：手机拍出电影感的10个技巧", "咖啡入坑指南：从速溶到手冲的进化",
  "极简主义生活：我断舍离的100天", "植物养护日记：如何把仙人掌养死",
  "宠物猫咪日常护理完全手册", "自制酸奶和奶酪的详细步骤",
  "家庭烘焙：新手也能成功的戚风蛋糕", "露营装备清单：新手首次露营必备",
  "骑行318川藏线：最真实的游记", "帆船入门：从陆地到大海的第一步",
  "滑雪新手指南：零基础到下坡的进阶", "徒步泰山：凌晨3点出发看日出",
  "2025年值得关注的10本新书推荐", "播客推荐：改变我思维方式的5档节目",
  "电影解析：《奥本海默》的叙事结构", "独立游戏推荐：Steam上的隐藏宝藏",
  "复古相机收藏指南：胶片摄影的魅力", "黑胶唱片入坑：模拟音质的温暖",
  "手账新手入门：从选本子到装饰技巧", "水彩画入门：零基础画出治愈风景",
  "街头摄影记录：城市中被忽视的瞬间", "汉字之美：我在书法课上的顿悟",
  "学日语300天：我的自学方法论", "西班牙语入门：30天能说基础对话",
  "副业变主业：我用写作月入过万的经历", "程序员转产品经理的心路历程",
  "远程工作2年：自律与孤独的另一面", "创业失败复盘：那些年踩过的坑",
  "理财入门：25岁开始投资的第一步", "指数基金定投：普通人的财富增长法",
  "买房避坑指南：我的第一套房经历", "信用卡攻略：如何薅羊毛不被坑",
  "职场沟通技巧：让汇报更有说服力", "如何在大公司生存：向上管理的艺术",
  "面试准备：算法+系统设计的通关指南", "跳槽经验分享：从小厂到大厂的蜕变",
  "独居生活指南：一个人也要好好生活", "30岁的焦虑与和解：写给同龄人",
  "养成早起习惯：5点起床的100天记录", "数字极简：我删掉了手机里90%的APP",
  "父母催婚的烦恼与边界感的建立", "城市候鸟：在北京漂泊10年的感悟",
  "家乡美食复刻：思念才下眉头却上心头", "春日踏青：发现城市里被忽视的公园",
  "夜市烟火气：记录那些街边小吃摊", "二手市集淘宝记：旧物背后的故事",
  "宅家一周：尝试了10道新菜的记录", "给未来的自己：写在30岁生日",
];

const DESCRIPTIONS = [
  "这是一次让我重新认识自己的旅行，记录下沿途最真实的风景与感动。",
  "分享我多年积累的实用经验，希望对同样在路上的你有所帮助。",
  "从零开始的探索之旅，踩过很多坑，也收获了意外的惊喜。",
  "用文字和图片记录下这段珍贵的时光，愿你看完也想立刻出发。",
  "这篇内容花了我很长时间整理，希望每一个细节都能帮到你。",
  "生活中那些被忽视的美好，值得被认真对待和记录下来。",
  "第一次尝试就成功了，原来比想象中简单得多，分享给大家。",
  "写给所有和我一样对此充满好奇的人，一起来探索吧。",
  "实测有效的方法，已经坚持了半年，变化真的很明显。",
  "这不是攻略，只是我的真实经历，带着体温的文字。",
];

const COMMENTS = [
  "写得太好了！收藏了！", "感谢分享，对我帮助很大～",
  "已经按照你的方法试过了，效果不错！", "期待你的下一篇！",
  "这个角度很独特，涨知识了", "我也有同样的经历，太有共鸣了",
  "干货满满，建议置顶！", "照片拍得真美，用的什么相机？",
  "赞一个！希望继续更新", "请问有没有更详细的教程？",
  "终于找到这篇文章了，正是我需要的", "写得很用心，点赞！",
  "已分享给朋友，大家都觉得很实用", "内容很扎实，慢慢看完了",
  "有没有后续？很期待！", "我也想去，能分享一下具体行程吗？",
];

// ── 工具函数 ──────────────────────────────────────────────────────────────────

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

// ── 主逻辑 ────────────────────────────────────────────────────────────────────

async function main() {
  await client.connect();
  console.log("✅ 数据库连接成功");

  // 1. 创建 10 个普通用户
  const userIds = [];
  const passwordHash = await bcrypt.hash("password123", 10);

  for (let i = 0; i < 10; i++) {
    const id = randomUUID();
    const name = NAMES[i % NAMES.length];
    const email = `user${i + 1}@mock.com`;
    await client.query(
      `INSERT INTO "User" (id, email, name, password, avatar, role, provider, "createdAt", "updatedAt")
       VALUES ($1,$2,$3,$4,$5,'user','local', NOW() - interval '${rand(30,365)} days', NOW())
       ON CONFLICT (email) DO UPDATE SET name=$3, avatar=$5
       RETURNING id`,
      [id, email, name, passwordHash, AVATARS[i % AVATARS.length]]
    );
    // 取实际 id（可能是 ON CONFLICT 返回的旧 id）
    const { rows } = await client.query(`SELECT id FROM "User" WHERE email=$1`, [email]);
    userIds.push(rows[0].id);
  }
  console.log(`✅ 用户创建完成，共 ${userIds.length} 个`);

  // 2. 创建 80 条 Item
  const itemIds = [];
  const statuses = ["active", "active", "active", "active", "pending", "inactive"];

  for (let i = 0; i < 80; i++) {
    const id = randomUUID();
    const title = TITLES[i % TITLES.length];
    const description = pick(DESCRIPTIONS);
    const imageUrl = COVER_IMAGES[i % COVER_IMAGES.length];
    const status = pick(statuses);
    const userId = pick(userIds);
    const daysBack = rand(1, 180);

    await client.query(
      `INSERT INTO "Item" (id, title, description, status, "imageUrl", "userId", "createdAt", "updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6, NOW() - interval '${daysBack} days', NOW() - interval '${rand(0, daysBack)} days')`,
      [id, title, description, status, imageUrl, userId]
    );
    itemIds.push({ id, userId });
  }
  console.log(`✅ 内容创建完成，共 ${itemIds.length} 条`);

  // 3. 创建评论（每条 active item 随机 0-5 条评论）
  let commentCount = 0;
  const { rows: activeItems } = await client.query(
    `SELECT id, "userId" FROM "Item" WHERE status='active'`
  );

  for (const item of activeItems) {
    const n = rand(0, 5);
    for (let j = 0; j < n; j++) {
      const commenterId = pick(userIds);
      await client.query(
        `INSERT INTO "Comment" (id, content, "userId", "itemId", "createdAt", "updatedAt")
         VALUES ($1,$2,$3,$4, NOW() - interval '${rand(0,30)} days', NOW())`,
        [randomUUID(), pick(COMMENTS), commenterId, item.id]
      );
      commentCount++;
    }
  }
  console.log(`✅ 评论创建完成，共 ${commentCount} 条`);

  // 4. 创建收藏（每个用户随机收藏 5-15 条 active item）
  let favCount = 0;
  for (const userId of userIds) {
    const shuffled = [...activeItems].sort(() => Math.random() - 0.5);
    const toFav = shuffled.slice(0, rand(5, 15));
    for (const item of toFav) {
      try {
        await client.query(
          `INSERT INTO "Favorite" (id, "userId", "itemId", "createdAt")
           VALUES ($1,$2,$3, NOW() - interval '${rand(0,60)} days')`,
          [randomUUID(), userId, item.id]
        );
        favCount++;
      } catch {
        // 忽略重复收藏
      }
    }
  }
  console.log(`✅ 收藏创建完成，共 ${favCount} 条`);

  await client.end();
  console.log("\n🎉 Mock 数据写入完成！");
}

main().catch((e) => { console.error(e); process.exit(1); });
