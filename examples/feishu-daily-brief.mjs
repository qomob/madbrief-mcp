#!/usr/bin/env node
/**
 * 开源模板：MADBRiEF 每日营销早报飞书群机器人（零外部依赖，Node.js 20+ 原生运行）
 *
 * 特性：
 * - 默认拉取免鉴权公开高信号流 https://madbrief.com/feed/agent?hours=24&limit=8
 * - 若配置了 MADBRIEF_API_KEY（mk_xxx），优先拉取 /api/v1/open/digest（含频道分组）
 * - 支持 --dry-run 本地预览飞书交互式卡片 JSON（不发请求）
 *
 * 使用示例：
 *   node feishu-daily-brief.mjs --dry-run
 *   FEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/xxx" node feishu-daily-brief.mjs
 */

const SITE_URL = (process.env.MADBRIEF_SITE_URL || 'https://madbrief.com').replace(/\/+$/, '');
const WEBHOOK_URL = process.env.FEISHU_WEBHOOK_URL || '';
const API_KEY = process.env.MADBRIEF_API_KEY || '';
const DRY_RUN = process.argv.includes('--dry-run');

function formatTodayBJT() {
  const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

async function fetchFeedItems() {
  if (API_KEY) {
    const res = await fetch(`${SITE_URL}/api/v1/open/digest`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    if (res.ok) {
      const data = await res.json();
      const items = [];
      for (const sec of data.sections || []) {
        for (const a of sec.articles || []) {
          items.push({
            title: a.title_zh || '无标题',
            summary: a.summary_zh || '',
            score: a.final_score ?? 80,
            source: a.source_name || 'MADBRiEF',
            article_url: a.id ? `${SITE_URL}/article/${a.id}` : `${SITE_URL}/daily`,
          });
        }
      }
      if (items.length > 0) {
        items.sort((a, b) => (b.score || 0) - (a.score || 0));
        return { date: data.date || formatTodayBJT(), items: items.slice(0, 8), mode: 'open-digest' };
      }
    }
  }

  const res = await fetch(`${SITE_URL}/feed/agent?hours=48&limit=8`);
  if (!res.ok) {
    throw new Error(`拉取 MADBRiEF 情报失败: HTTP ${res.status}`);
  }
  const data = await res.json();
  return {
    date: formatTodayBJT(),
    items: (data.items || []).slice(0, 8),
    mode: 'public-agent-feed',
  };
}

function buildFeishuCard({ date, items, mode }) {
  const lines = items.map((item, idx) => {
    const score = item.score != null ? ` · ${Math.round(item.score)}分` : '';
    const summary = item.summary ? `\n   ${String(item.summary).replace(/\s+/g, ' ').slice(0, 72)}…` : '';
    const link = item.article_url || `${SITE_URL}/daily`;
    return `**${idx + 1}. [${item.title}](${link})**\n   来源：${item.source || '行业信源'}${score}${summary}`;
  });

  const bodyMd =
    lines.length > 0
      ? lines.join('\n\n')
      : '今日暂无新增高信号情报，点击下方按钮查看历史日报与案例库。';

  return {
    msg_type: 'interactive',
    card: {
      config: { wide_screen_mode: true },
      header: {
        template: 'red',
        title: {
          tag: 'plain_text',
          content: `MADBRiEF 每日营销决策早报 · ${date}`,
        },
      },
      elements: [
        {
          tag: 'markdown',
          content: bodyMd,
        },
        { tag: 'hr' },
        {
          tag: 'note',
          elements: [
            {
              tag: 'plain_text',
              content: `数据来源：MADBRiEF（疯狂简报）· 模式：${mode} · 每日 08:00 更新`,
            },
          ],
        },
        {
          tag: 'action',
          actions: [
            {
              tag: 'button',
              text: { tag: 'plain_text', content: '查看今日完整 MAD 日报' },
              type: 'primary',
              url: `${SITE_URL}/daily?date=${date}`,
            },
            {
              tag: 'button',
              text: { tag: 'plain_text', content: '逛逛 MAD 标讯雷达' },
              type: 'default',
              url: `${SITE_URL}/tenders`,
            },
          ],
        },
      ],
    },
  };
}

async function main() {
  const feed = await fetchFeedItems();
  const payload = buildFeishuCard(feed);

  if (DRY_RUN) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (!WEBHOOK_URL) {
    console.error('❌ 请设置环境变量 FEISHU_WEBHOOK_URL（或先传 --dry-run 预览卡片 JSON）');
    process.exit(1);
  }

  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`飞书 Webhook 推送失败 HTTP ${res.status}: ${text}`);
  }
  console.log(`✅ 已推送 ${feed.items.length} 条 MADBRiEF 营销早报到飞书: ${text}`);
}

main().catch((err) => {
  console.error('❌ 执行失败:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
