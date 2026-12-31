#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(await fs.readFile(path.join(root, "migration-manifest.json"), "utf8"));
const brandColors = { primary: "#7F22FE", light: "#A684FF", dark: "#7008E7" };
// 不进侧边导航的地区受限 spicy 直链文档页（未录入 migration-manifest.json 时自动补齐 OpenAPI 与多语言重定向）。
const directOnlySlugs = [
  "happywan-spicy/happywan-spicy-t2v",
  "happywan-spicy/happywan-spicy-i2v",
  "happywan-spicy/happywan-spicy-r2v",
  "happywan-spicy/happywan-spicy-edit",
  "happywan-spicy/happywan-spicy-extend",
  "happywan-prime-spicy/happywan-prime-spicy-t2v",
  "happywan-prime-spicy/happywan-prime-spicy-i2v",
  "happywan-prime-spicy/happywan-prime-spicy-r2v",
  "happywan-prime-spicy/happywan-prime-spicy-edit",
  "happywan-prime-spicy/happywan-prime-spicy-extend",
  "happywan-lite/happywan-lite",
  "happywan-prime-lite/happywan-prime-lite",
  "wan/wan3-0-prime-pro-spicy-t2v",
  "wan/wan3-0-prime-pro-spicy-i2v",
  "wan/wan3-0-prime-pro-spicy-r2v",
  "wan/wan3-0-video-prime-pro-spicy",
];
const manifestSlugSet = new Set(manifest.pages.map((page) => page.slug));
const extraDirectSlugs = directOnlySlugs.filter((slug) => !manifestSlugSet.has(slug));
const openApiSources = [
  ...manifest.pages
    .filter((page) => page.schema)
    .flatMap((page) => {
      const basename = page.slug.replaceAll("/", "--");
      return [
        `api-reference/openapi/${basename}.yaml`,
        `api-reference/openapi/${basename}.zh.yaml`,
      ];
    }),
  ...extraDirectSlugs.flatMap((slug) => {
    const basename = slug.replaceAll("/", "--");
    return [
      `api-reference/openapi/${basename}.yaml`,
      `api-reference/openapi/${basename}.zh.yaml`,
    ];
  }),
];

const guideGroups = [
  { en: "Overview", zh: "概览", icon: "compass", slugs: ["introduction", "quickstart", "authentication", "endpoint-conventions"] },
  { en: "Core concepts", zh: "核心概念", icon: "blocks", slugs: ["asynchronous-tasks", "webhooks", "error-codes"] },
];

const llmGuideGroups = [
  { en: "Overview", zh: "概览", icon: "compass", slugs: ["llm/overview"] },
  {
    en: "Coding Agents",
    zh: "终端编程代理",
    icon: "terminal",
    slugs: [
      "llm/claude-code",
      "llm/codex",
      "llm/gemini-cli",
      "llm/opencode",
      "llm/openclaw",
      "llm/deepseek-harness",
    ],
  },
  {
    en: "IDE & Extensions",
    zh: "IDE 与编辑器插件",
    icon: "code-2",
    slugs: ["llm/cursor", "llm/cline", "llm/trae-solo"],
  },
  {
    en: "Chat Clients & SDK",
    zh: "聊天客户端与 SDK",
    icon: "messages-square",
    slugs: ["llm/cherry-studio", "llm/chatbox", "llm/api-sdk"],
  },
];

const llmGuideSlugs = llmGuideGroups.flatMap((group) => group.slugs);

const apiGroups = [
  {
    en: "Images",
    zh: "图片",
    icon: "image",
    groups: [
      { en: "GPT Image 2", zh: "GPT Image 2", icon: "wand-sparkles", prefix: "gpt-image-2/" },
      { en: "GPT Image 2.5", zh: "GPT Image 2.5", icon: "wand-sparkles", prefix: "gpt-image-2.5/" },
      { en: "GPT Image 2.6", zh: "GPT Image 2.6", icon: "wand-sparkles", prefix: "gpt-image-2.6/" },
      { en: "AI Influencer", zh: "AI Influencer", icon: "user-round", slugs: ["ai-influencer/ai-influencer"] },
      { en: "Muse Image 2", zh: "Muse Image 2", icon: "aperture", slugs: ["muse-image-2/muse-image-2"] },
      {
        en: "Midjourney",
        zh: "Midjourney",
        icon: "palette",
        groups: [
          { en: "Midjourney V8", zh: "Midjourney V8", slugs: ["midjourney/midjourney-v8.2", "midjourney/midjourney-v8.1"] },
          { en: "Midjourney V7", zh: "Midjourney V7", slugs: ["midjourney/midjourney-v7"] },
        ],
      },
      { en: "Nano Banana", zh: "Nano Banana", icon: "banana", prefix: "nano-banana/" },
      {
        en: "Qwen Image",
        zh: "Qwen Image",
        icon: "sparkles",
        groups: [
          { en: "Qwen Image 3.5", zh: "Qwen Image 3.5", slugs: ["qwen-image/qwen-image-3.5"] },
          { en: "Qwen Image 3.0", zh: "Qwen Image 3.0", slugs: ["qwen-image/qwen-image-3.0", "qwen-image/qwen-image-3.0-pro"] },
          { en: "Qwen Image 2.1", zh: "Qwen Image 2.1", slugs: ["qwen-image/qwen-image-2.1-pro", "qwen-image/qwen-image-2.1-turbo"] },
        ],
      },
      {
        en: "Seedream",
        zh: "Seedream",
        icon: "flower-2",
        groups: [
          { en: "Seedream V4.5", zh: "Seedream V4.5", slugs: ["seedream/4-5-text-to-image", "seedream/4-5-image-to-image"] },
          { en: "Seedream V5.0 Lite", zh: "Seedream V5.0 Lite", slugs: ["seedream/5-0-lite-text-to-image", "seedream/5-0-lite-image-to-image"] },
          { en: "Seedream V5.0 Pro", zh: "Seedream V5.0 Pro", slugs: ["seedream/5-0-pro-text-to-image", "seedream/5-0-pro-image-to-image", "seedream/5-0-pro-layer"] },
          { en: "Seedream V5.0 Flash", zh: "Seedream V5.0 Flash", slugs: ["seedream/5-0-flash-text-to-image", "seedream/5-0-flash-image-to-image", "seedream/5-0-flash-layer"] },
          // Seedream 5.5 spicy 版不对中国大陆地区开放，与其它 spicy 系列一致不进导航，仅保留直链文档页。
          { en: "Seedream V5.5", zh: "Seedream V5.5", slugs: ["seedream/5-5-text-to-image", "seedream/5-5-image-to-image", "seedream/5-5-layer"] },
        ],
      },
      {
        en: "Wan Image",
        zh: "Wan Image",
        icon: "cloud-sun",
        groups: [
          { en: "Wan Image V2.7", zh: "Wan Image V2.7", slugs: ["wan/2-7-text-to-image", "wan/2-7-image-to-image"] },
          { en: "Wan Image V2.7 Pro", zh: "Wan Image V2.7 Pro", slugs: ["wan/2-7-text-to-image-pro", "wan/2-7-image-to-image-pro"] },
        ],
      },
    ],
  },
  {
    en: "Videos",
    zh: "视频",
    icon: "video",
    groups: [
      {
        en: "Veo",
        zh: "Veo",
        icon: "clapperboard",
        groups: [
          { en: "Veo 3.1 Lite", zh: "Veo 3.1 Lite", slugs: ["veo/3-1-lite", "veo/3-1-lite-4k"] },
          { en: "Veo 3.1 Fast", zh: "Veo 3.1 Fast", slugs: ["veo/3-1-fast", "veo/3-1-fast-4k", "veo/3-1-fast-ref"] },
          { en: "Veo 3.1 Quality", zh: "Veo 3.1 Quality", slugs: ["veo/3-1-quality", "veo/3-1-quality-4k"] },
        ],
      },
      {
        en: "Seedance",
        zh: "Seedance",
        icon: "film",
        groups: [
          {
            en: "Seedance 1.0",
            zh: "Seedance 1.0",
            groups: [
              { en: "Seedance 1.0 Lite", zh: "Seedance 1.0 Lite", slugs: ["seedance/seedance-1-0-lite-t2v", "seedance/seedance-1-0-lite-i2v", "seedance/seedance-1-0-lite-i2v-ref"] },
              { en: "Seedance 1.0 Pro Fast", zh: "Seedance 1.0 Pro Fast", slugs: ["seedance/seedance-1-0-pro-fast-t2v", "seedance/seedance-1-0-pro-fast-i2v"] },
              { en: "Seedance 1.0 Pro", zh: "Seedance 1.0 Pro", slugs: ["seedance/seedance-1-0-pro-i2v", "seedance/seedance-1-0-pro-t2v"] },
            ],
          },
          { en: "Seedance 1.5", zh: "Seedance 1.5", slugs: ["seedance/seedance-1-5-pro-i2v", "seedance/seedance-1-5-pro-t2v"] },
          {
            en: "Seedance 2.0",
            zh: "Seedance 2.0",
            groups: [
              { en: "Seedance 2.0 Pro", zh: "Seedance 2.0 Pro", slugs: ["seedance/2-0-text-to-video", "seedance/2-0-image-to-video", "seedance/2-0-reference-to-video"] },
              { en: "Seedance 2.0 Fast", zh: "Seedance 2.0 Fast", slugs: ["seedance/2-0-fast-text-to-video", "seedance/2-0-fast-image-to-video", "seedance/2-0-fast-reference-to-video"] },
              { en: "Seedance 2.0 Mini", zh: "Seedance 2.0 Mini", slugs: ["seedance/2-0-mini-image-to-video", "seedance/2-0-mini-reference-to-video", "seedance/2-0-mini-text-to-video"] },
              { en: "Seedance 2.0 X", zh: "Seedance 2.0 X 低价版", slugs: ["seedance/2-0-x-text-to-video", "seedance/2-0-x-image-to-video", "seedance/2-0-x-reference-to-video"] },
            ],
          },
          {
            en: "Seedance 2.5",
            zh: "Seedance 2.5",
            // spicy 版不对中国大陆地区开放，与 2.0 spicy 一致不进导航。
            groups: [
              { en: "Seedance 2.5", zh: "Seedance 2.5", slugs: ["seedance/2-5-text-to-video", "seedance/2-5-image-to-video", "seedance/2-5-reference-to-video", "seedance/2-5-draft", "seedance/2-5-video-edit", "seedance/2-5-video-extend"] },
              { en: "Seedance 2.5 Lite", zh: "Seedance 2.5 特价版", slugs: ["seedance/2-5-lite-text-to-video", "seedance/2-5-lite-image-to-video", "seedance/2-5-lite-reference-to-video"] },
              { en: "Seedance 2.5 Flash", zh: "Seedance 2.5 Flash", slugs: ["seedance/2-5-flash-text-to-video", "seedance/2-5-flash-image-to-video", "seedance/2-5-flash-reference-to-video", "seedance/2-5-flash-video-edit", "seedance/2-5-flash-video-extend"] },
              { en: "Seedance 2.5 Flash Lite", zh: "Seedance 2.5 Flash 特价版", slugs: ["seedance/2-5-flash-lite-text-to-video", "seedance/2-5-flash-lite-image-to-video", "seedance/2-5-flash-lite-reference-to-video", "seedance/2-5-flash-lite-video-edit", "seedance/2-5-flash-lite-video-extend"] },
              { en: "Seedance 2.5 X", zh: "Seedance 2.5 X 低价版", slugs: ["seedance/2-5-x-text-to-video", "seedance/2-5-x-image-to-video", "seedance/2-5-x-reference-to-video"] },
            ],
          },
          {
            en: "Seedance 2.6",
            zh: "Seedance 2.6",
            // spicy 版不对中国大陆地区开放，与 2.0/2.5 spicy 一致不进导航。
            slugs: [
              "seedance/2-6-text-to-video",
              "seedance/2-6-image-to-video",
              "seedance/2-6-reference-to-video",
              "seedance/2-6-video-edit",
              "seedance/2-6-video-extend",
            ],
          },
        ],
      },
      {
        en: "Grok Imagine",
        zh: "Grok Imagine",
        icon: "orbit",
        groups: [
          { en: "Grok Imagine Video 1.0", zh: "Grok Imagine Video 1.0", slugs: ["grok-imagine/grok-imagine-t2v", "grok-imagine/grok-imagine-i2v"] },
          { en: "Grok Imagine Video 1.5", zh: "Grok Imagine Video 1.5", slugs: ["grok-imagine-1-5/grok-imagine-1-5-fast", "grok-imagine-1-5/grok-imagine-1-5-preview", "grok-imagine-1-5/grok-imagine-1-5-vip"] },
        ],
      },
      { en: "Sora 2", zh: "Sora 2", icon: "aperture", prefix: "sora-2/" },
      {
        en: "MAGI-2.5",
        zh: "MAGI-2.5",
        icon: "film",
        slugs: [
          "magi-2-5/magi-2-5-t2v",
          "magi-2-5/magi-2-5-i2v",
          "magi-2-5/magi-2-5-r2v",
        ],
      },
      {
        en: "MAGI-2",
        zh: "MAGI-2",
        icon: "film",
        slugs: ["magi-2/magi-2-t2v", "magi-2/magi-2-i2v", "magi-2/magi-2-r2v"],
      },
      {
        en: "MAGI-2 Lite",
        zh: "MAGI-2 Lite",
        icon: "film",
        slugs: [
          "magi-2-lite/magi-2-lite-t2v",
          "magi-2-lite/magi-2-lite-i2v",
          "magi-2-lite/magi-2-lite-r2v",
        ],
      },
      {
        en: "HeyGen Avatar",
        zh: "HeyGen Avatar",
        icon: "user-round",
        slugs: [
          "heygen-avatar/heygen-avatar-6-i2v",
          "heygen-avatar/heygen-avatar-6-v2v",
          "heygen-avatar/heygen-avatar-6-turbo-i2v",
          "heygen-avatar/heygen-avatar-6-turbo-v2v",
        ],
      },
      {
        en: "Muse Video 2",
        zh: "Muse Video 2",
        icon: "clapperboard",
        groups: [
          {
            en: "Muse Video 2",
            zh: "Muse Video 2",
            slugs: [
              "muse-video-2/muse-video-2-t2v",
              "muse-video-2/muse-video-2-i2v",
              "muse-video-2/muse-video-2-r2v",
              "muse-video-2/muse-video-2-edit",
              "muse-video-2/muse-video-2-extend",
            ],
          },
          {
            en: "Muse Video 2 Saver",
            zh: "Muse Video 2 特价版",
            slugs: [
              "muse-video-2/muse-video-2-saver-t2v",
              "muse-video-2/muse-video-2-saver-i2v",
              "muse-video-2/muse-video-2-saver-r2v",
            ],
          },
        ],
      },
      {
        en: "Muse Video (Legacy)",
        zh: "Muse Video（已下线 · 路由至 v2）",
        icon: "sparkles",
        slugs: [
          "muse-video/muse-video-t2v",
          "muse-video/muse-video-i2v",
          "muse-video/muse-video-r2v",
          "muse-video/muse-video-extend",
        ],
      },
      {
        en: "PixVerse V7",
        zh: "PixVerse V7",
        icon: "film",
        slugs: [
          "pixverse-v7/pixverse-v7-t2v",
          "pixverse-v7/pixverse-v7-i2v",
          "pixverse-v7/pixverse-v7-r2v",
        ],
      },
      { en: "Gemini Omni", zh: "Gemini Omni", icon: "gem", prefix: "gemini-omni/" },
      {
        en: "Gemini Omni Flash 1.1 Lite",
        zh: "Gemini Omni Flash 1.1 特价版",
        icon: "gem",
        slugs: [
          "gemini-omni-flash-1.1-lite/gemini-omni-flash-1.1-lite-t2v",
          "gemini-omni-flash-1.1-lite/gemini-omni-flash-1.1-lite-i2v",
          "gemini-omni-flash-1.1-lite/gemini-omni-flash-1.1-lite-r2v",
        ],
      },
      {
        en: "Gemini Omni Flash 1.2",
        zh: "Gemini Omni Flash 1.2",
        icon: "gem",
        slugs: [
          "gemini-omni-flash-1.2/gemini-omni-flash-1.2-t2v",
          "gemini-omni-flash-1.2/gemini-omni-flash-1.2-i2v",
          "gemini-omni-flash-1.2/gemini-omni-flash-1.2-r2v",
          "gemini-omni-flash-1.2/gemini-omni-flash-1.2-edit",
          "gemini-omni-flash-1.2/gemini-omni-flash-1.2-extend",
        ],
      },
      {
        en: "Gemini Omni Flash 1.2 Lite",
        zh: "Gemini Omni Flash 1.2 特价版",
        icon: "gem",
        slugs: [
          "gemini-omni-flash-1.2-lite/gemini-omni-flash-1.2-lite-t2v",
          "gemini-omni-flash-1.2-lite/gemini-omni-flash-1.2-lite-i2v",
          "gemini-omni-flash-1.2-lite/gemini-omni-flash-1.2-lite-r2v",
          "gemini-omni-flash-1.2-lite/gemini-omni-flash-1.2-lite-edit",
          "gemini-omni-flash-1.2-lite/gemini-omni-flash-1.2-lite-extend",
        ],
      },
      { en: "MiniMax H3", zh: "MiniMax H3", icon: "scan", prefix: "minimax-h3/" },
      {
        en: "MiniMax H3 Lite",
        zh: "MiniMax H3 Lite",
        icon: "zap",
        slugs: [
          "minimax-h3-lite/minimax-h3-lite",
          "minimax-h3-lite/minimax-h3-lite-t2v",
          "minimax-h3-lite/minimax-h3-lite-i2v",
          "minimax-h3-lite/minimax-h3-lite-r2v",
        ],
      },
      {
        en: "MiniMax H3 Max",
        zh: "MiniMax H3 Max",
        icon: "flame",
        slugs: [
          "minimax-h3-max/minimax-h3-max-t2v",
          "minimax-h3-max/minimax-h3-max-i2v",
          "minimax-h3-max/minimax-h3-max-r2v",
          "minimax-h3-max/minimax-h3-max-lip-sync",
        ],
      },
      {
        en: "HappyWan",
        zh: "HappyWan",
        icon: "sparkles",
        groups: [
          {
            en: "HappyWan",
            zh: "HappyWan 标准版",
            slugs: [
              "happywan/happywan",
              "happywan/happywan-t2v",
              "happywan/happywan-i2v",
              "happywan/happywan-r2v",
              "happywan/happywan-edit",
              "happywan/happywan-extend",
            ],
          },
          {
            en: "HappyWan Lite",
            zh: "HappyWan 特价版",
            slugs: [
              "happywan-lite/happywan-lite-t2v",
              "happywan-lite/happywan-lite-i2v",
              "happywan-lite/happywan-lite-r2v",
            ],
          },
          {
            en: "HappyWan Prime",
            zh: "HappyWan Prime 优速版",
            slugs: [
              "happywan-prime/happywan-prime",
              "happywan-prime/happywan-prime-t2v",
              "happywan-prime/happywan-prime-i2v",
              "happywan-prime/happywan-prime-r2v",
              "happywan-prime/happywan-prime-edit",
              "happywan-prime/happywan-prime-extend",
            ],
          },
          {
            en: "HappyWan Prime Lite",
            zh: "HappyWan Prime 特价版",
            slugs: [
              "happywan-prime-lite/happywan-prime-lite-t2v",
              "happywan-prime-lite/happywan-prime-lite-i2v",
              "happywan-prime-lite/happywan-prime-lite-r2v",
            ],
          },
        ],
      },
      // HappyWan Spicy / HappyWan Prime Spicy 不对中国大陆/港澳地区开放，与其它 spicy 系列一致不进导航，仅保留直链文档页。
      {
        en: "Wan Video",
        zh: "Wan Video",
        icon: "cloud",
        groups: [
          { en: "Wan 2.7", zh: "Wan 2.7", slugs: ["wan/wan2-7-i2v", "wan/wan2-7-t2v", "wan/wan2-7-videoedit"] },
          { en: "Wan 3.0", zh: "Wan 3.0", slugs: ["wan/wan3-0-i2v", "wan/wan3-0-r2v", "wan/wan3-0-t2v"] },
          { en: "Wan 3.0 Prime", zh: "Wan 3.0 Prime", slugs: ["wan/wan3-0-prime-i2v", "wan/wan3-0-prime-r2v", "wan/wan3-0-prime-t2v"] },
        ],
      },
      {
        en: "Kling 4.5",
        zh: "Kling 4.5",
        icon: "clapperboard",
        slugs: [
          "kling-4.5/kling-4.5-preview-t2v",
          "kling-4.5/kling-4.5-preview-i2v",
          "kling-4.5/kling-4.5-preview-r2v",
          "kling-4.5/kling-4.5-preview-draft",
          "kling-4.5/kling-4.5-preview-lite-t2v",
          "kling-4.5/kling-4.5-preview-lite-i2v",
        ],
      },
      {
        en: "Kling 4.0",
        zh: "Kling 4.0",
        icon: "clapperboard",
        slugs: ["kling-4.0/kling-4.0-t2v", "kling-4.0/kling-4.0-i2v", "kling-4.0/kling-4.0-r2v"],
      },
      {
        en: "Kling 3.0",
        zh: "Kling 3.0",
        icon: "clapperboard",
        groups: [
          { en: "Kling 3.0", zh: "Kling 3.0", slugs: ["kling-3.0/kling-3.0-t2v", "kling-3.0/kling-3.0-i2v"] },
          { en: "Kling 3.0 Turbo", zh: "Kling 3.0 Turbo", slugs: ["kling-3.0/kling-3.0-turbo-t2v", "kling-3.0/kling-3.0-turbo-i2v"] },
          {
            en: "Kling 3.0 Omni",
            zh: "Kling 3.0 Omni",
            slugs: ["kling-3.0/kling-3.0-omni-t2v", "kling-3.0/kling-3.0-omni-i2v", "kling-3.0/kling-3.0-omni-r2v", "kling-3.0/kling-3.0-omni-edit"],
          },
        ],
      },
    ],
  },
  {
    en: "Audio",
    zh: "音频",
    icon: "audio-lines",
    groups: [
      {
        en: "Seed Audio 1.5",
        zh: "Seed Audio 1.5",
        icon: "music",
        slugs: [
          "seed-audio-1.5/seed-audio-1.5-t2a",
          "seed-audio-1.5/seed-audio-1.5-v2a",
          "seed-audio-1.5/seed-audio-1.5-dubbing",
          "seed-audio-1.5/seed-audio-1.5-separation",
        ],
      },
    ],
  },
  {
    en: "Tools",
    zh: "工具",
    icon: "wrench",
    groups: [
      {
        en: "Video Upscaler",
        zh: "视频超分",
        icon: "wand-sparkles",
        slugs: [
          "video-upscaler/video-upscaler-lite",
          "video-upscaler/video-upscaler-pro",
        ],
      },
      {
        en: "Genjutsu",
        zh: "Genjutsu",
        icon: "wand-sparkles",
        slugs: [
          "genjutsu/genjutsu-1-0-motion-transfer",
          "genjutsu/genjutsu-1-0-object-swap",
          "genjutsu/genjutsu-light-1-0-object-swap",
        ],
      },
      { en: "Kling Motion Control", zh: "Kling 动作控制", icon: "person-standing", prefix: "kling/" },
      { en: "Motion Control", zh: "动作控制", icon: "move-3d", prefix: "motion-control/" },
    ],
  },
  { en: "Tasks", zh: "任务", icon: "list-checks", slugs: ["query-image-task", "query-video-task", "query-audio-task"] },
];

const schemaRedirects = {
  "/14024404d0": "/nano-banana/nano-banana-pro",
  "/14024943d0": "/seedream/4-5-text-to-image",
  "/14025414d0": "/seedream/5-0-lite-text-to-image",
  "/14024675d0": "/gpt-image-2/gpt-image-2",
  "/14024783d0": "/query-image-task",
  "/14025470d0": "/wan/2-7-text-to-image",
  "/14027954d0": "/wan/2-7-image-to-image",
  "/14027955d0": "/wan/2-7-text-to-image-pro",
  "/14027966d0": "/wan/2-7-image-to-image-pro",
  "/14037703d0": "/veo/3-1-fast",
  "/14126452d0": "/seedance/2-0-text-to-video",
  "/14126895d0": "/seedance/2-0-image-to-video",
  "/14126909d0": "/seedance/2-0-reference-to-video",
  "/14139985d0": "/seedance/2-0-fast-text-to-video",
  "/14139986d0": "/seedance/2-0-fast-image-to-video",
  "/14139989d0": "/seedance/2-0-fast-reference-to-video",
  "/14454319d0": "/gpt-image-2/gpt-image-2",
  "/14454323d0": "/gpt-image-2/gpt-image-2",
  "/14563793d0": "/grok-imagine/grok-imagine-t2v",
  "/14563794d0": "/grok-imagine/grok-imagine-i2v",
  "/14667206d0": "/sora-2/sora-2-vip",
  "/14807471d0": "/nano-banana/nano-banana-2",
  "/15589232d0": "/grok-imagine-1-5/grok-imagine-1-5-preview",
  "/15747666d0": "/veo/3-1-fast-4k",
  "/15747672d0": "/veo/3-1-fast-ref",
  "/15747849d0": "/veo/3-1-quality",
  "/15747934d0": "/veo/3-1-quality-4k",
  "/15748097d0": "/gemini-omni/gemini-omni-t2v",
  "/15748175d0": "/gemini-omni/gemini-omni-i2v",
  "/15748545d0": "/gemini-omni/gemini-omni-r2v",
  "/15748551d0": "/gemini-omni/gemini-omni-extend",
  "/16626823d0": "/grok-imagine-1-5/grok-imagine-1-5-fast",
  "/16724960d0": "/gpt-image-2/gpt-image-2-saver",
  "/16809455d0": "/minimax-h3/minimax-h3-t2v",
  "/16809456d0": "/minimax-h3/minimax-h3-i2v",
  "/16809458d0": "/minimax-h3/minimax-h3-r2v"
};

function pagePath(language, slug) {
  return language === "en" ? slug : `zh-CN/${slug}`;
}

function matchesNavigationGroup(page, group) {
  const matchesPrefix = (group.prefix && page.slug.startsWith(group.prefix)) ||
    group.prefixes?.some((prefix) => page.slug.startsWith(prefix));
  const matchesClassification = !group.classifications ||
    page.classifications?.some((classification) => group.classifications.includes(classification));
  return matchesPrefix && matchesClassification;
}

function localizedGroups(language, groups) {
  return groups.map((group) => {
    const localizedGroup = { group: group[language], ...(group.icon ? { icon: group.icon } : {}) };
    if (group.groups) {
      return { ...localizedGroup, pages: localizedGroups(language, group.groups) };
    }
    const matches = group.slugs
      ? group.slugs.map((slug) => ({ slug }))
      : manifest.pages.filter((page) => matchesNavigationGroup(page, group));
    return { ...localizedGroup, pages: matches.map((page) => pagePath(language, page.slug)) };
  });
}

function localizedTabs(language) {
  return [
    {
      tab: language === "en" ? "Get Started" : "开始使用",
      groups: localizedGroups(language, guideGroups),
    },
    {
      tab: language === "en" ? "LLM Guides" : "LLM 指南",
      groups: localizedGroups(language, llmGuideGroups),
    },
    {
      tab: language === "en" ? "API Reference" : "API 参考",
      groups: localizedGroups(language, apiGroups),
    },
  ];
}

const redirects = [
  { source: "/", destination: "/introduction", permanent: false },
  { source: "/llm", destination: "/llm/overview", permanent: false },
  { source: "/en/llm", destination: "/llm/overview", permanent: true },
  { source: "/zh/llm", destination: "/zh-CN/llm/overview", permanent: true },
  { source: "/zh-CN/llm", destination: "/zh-CN/llm/overview", permanent: false },
  ...llmGuideSlugs.flatMap((slug) => [
    { source: `/en/${slug}`, destination: `/${slug}`, permanent: true },
    { source: `/zh/${slug}`, destination: `/zh-CN/${slug}`, permanent: true },
  ]),
  // 素材库接口已下线：assetId 引用不再对外开放，生成请求只接受公网媒体 URL。
  { source: "/seedance/asset-upload", destination: "/seedance/2-0-reference-to-video", permanent: true },
  { source: "/en/seedance/asset-upload", destination: "/seedance/2-0-reference-to-video", permanent: true },
  { source: "/zh/seedance/asset-upload", destination: "/zh-CN/seedance/2-0-reference-to-video", permanent: true },
  { source: "/zh-CN/seedance/asset-upload", destination: "/zh-CN/seedance/2-0-reference-to-video", permanent: true },
  { source: "/seedance/asset-detail", destination: "/seedance/2-0-reference-to-video", permanent: true },
  { source: "/en/seedance/asset-detail", destination: "/seedance/2-0-reference-to-video", permanent: true },
  { source: "/zh/seedance/asset-detail", destination: "/zh-CN/seedance/2-0-reference-to-video", permanent: true },
  { source: "/zh-CN/seedance/asset-detail", destination: "/zh-CN/seedance/2-0-reference-to-video", permanent: true },
  { source: "/gpt-image-2/gpt-image-2-edit", destination: "/gpt-image-2/gpt-image-2", permanent: true },
  { source: "/en/gpt-image-2/gpt-image-2-edit", destination: "/gpt-image-2/gpt-image-2", permanent: true },
  { source: "/zh/gpt-image-2/gpt-image-2-edit", destination: "/zh-CN/gpt-image-2/gpt-image-2", permanent: true },
  { source: "/sora-2/sora-2", destination: "/sora-2/sora-2-vip", permanent: true },
  { source: "/sora-2/sora-2-pro", destination: "/sora-2/sora-2-vip", permanent: true },
  { source: "/en/sora-2/sora-2", destination: "/sora-2/sora-2-vip", permanent: true },
  { source: "/en/sora-2/sora-2-pro", destination: "/sora-2/sora-2-vip", permanent: true },
  { source: "/zh/sora-2/sora-2", destination: "/zh-CN/sora-2/sora-2-vip", permanent: true },
  { source: "/zh/sora-2/sora-2-pro", destination: "/zh-CN/sora-2/sora-2-vip", permanent: true },
  { source: "/zh-CN/sora-2/sora-2", destination: "/zh-CN/sora-2/sora-2-vip", permanent: true },
  { source: "/zh-CN/sora-2/sora-2-pro", destination: "/zh-CN/sora-2/sora-2-vip", permanent: true },
  { source: "/zh-CN/seedance/seedance-2-0-mini-i2v", destination: "/zh-CN/seedance/2-0-mini-image-to-video", permanent: true },
  { source: "/zh-CN/seedance/seedance-2-0-mini-r2v", destination: "/zh-CN/seedance/2-0-mini-reference-to-video", permanent: true },
  { source: "/zh-CN/seedance/seedance-2-0-mini-t2v", destination: "/zh-CN/seedance/2-0-mini-text-to-video", permanent: true },
  { source: "/seedance/doubao-seedance-1-0-pro-fast-t2v", destination: "/seedance/seedance-1-0-pro-fast-t2v", permanent: true },
  { source: "/en/seedance/doubao-seedance-1-0-pro-fast-t2v", destination: "/seedance/seedance-1-0-pro-fast-t2v", permanent: true },
  { source: "/zh/seedance/doubao-seedance-1-0-pro-fast-t2v", destination: "/zh-CN/seedance/seedance-1-0-pro-fast-t2v", permanent: true },
  { source: "/zh-CN/seedance/doubao-seedance-1-0-pro-fast-t2v", destination: "/zh-CN/seedance/seedance-1-0-pro-fast-t2v", permanent: true },
  { source: "/heygen-avatar/heygen-avatar-iv", destination: "/heygen-avatar/heygen-avatar-6-i2v", permanent: true },
  { source: "/en/heygen-avatar/heygen-avatar-iv", destination: "/heygen-avatar/heygen-avatar-6-i2v", permanent: true },
  { source: "/zh/heygen-avatar/heygen-avatar-iv", destination: "/zh-CN/heygen-avatar/heygen-avatar-6-i2v", permanent: true },
  { source: "/zh-CN/heygen-avatar/heygen-avatar-iv", destination: "/zh-CN/heygen-avatar/heygen-avatar-6-i2v", permanent: true },
  { source: "/heygen-avatar/heygen-avatar-6-turbo", destination: "/heygen-avatar/heygen-avatar-6-turbo-i2v", permanent: true },
  { source: "/en/heygen-avatar/heygen-avatar-6-turbo", destination: "/heygen-avatar/heygen-avatar-6-turbo-i2v", permanent: true },
  { source: "/zh/heygen-avatar/heygen-avatar-6-turbo", destination: "/zh-CN/heygen-avatar/heygen-avatar-6-turbo-i2v", permanent: true },
  { source: "/zh-CN/heygen-avatar/heygen-avatar-6-turbo", destination: "/zh-CN/heygen-avatar/heygen-avatar-6-turbo-i2v", permanent: true },
  { source: "/seedream/5-5-image-editing", destination: "/seedream/5-5-image-to-image", permanent: true },
  { source: "/en/seedream/5-5-image-editing", destination: "/seedream/5-5-image-to-image", permanent: true },
  { source: "/zh/seedream/5-5-image-editing", destination: "/zh-CN/seedream/5-5-image-to-image", permanent: true },
  { source: "/zh-CN/seedream/5-5-image-editing", destination: "/zh-CN/seedream/5-5-image-to-image", permanent: true },
  { source: "/seedream/5-5-layer-decomposition", destination: "/seedream/5-5-layer", permanent: true },
  { source: "/en/seedream/5-5-layer-decomposition", destination: "/seedream/5-5-layer", permanent: true },
  { source: "/zh/seedream/5-5-layer-decomposition", destination: "/zh-CN/seedream/5-5-layer", permanent: true },
  { source: "/zh-CN/seedream/5-5-layer-decomposition", destination: "/zh-CN/seedream/5-5-layer", permanent: true },
  { source: "/muse-video-2/muse-video-2-lite-t2v", destination: "/muse-video-2/muse-video-2-saver-t2v", permanent: true },
  { source: "/en/muse-video-2/muse-video-2-lite-t2v", destination: "/muse-video-2/muse-video-2-saver-t2v", permanent: true },
  { source: "/zh/muse-video-2/muse-video-2-lite-t2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-t2v", permanent: true },
  { source: "/zh-CN/muse-video-2/muse-video-2-lite-t2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-t2v", permanent: true },
  { source: "/muse-video-2/muse-video-2-lite-i2v", destination: "/muse-video-2/muse-video-2-saver-i2v", permanent: true },
  { source: "/en/muse-video-2/muse-video-2-lite-i2v", destination: "/muse-video-2/muse-video-2-saver-i2v", permanent: true },
  { source: "/zh/muse-video-2/muse-video-2-lite-i2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-i2v", permanent: true },
  { source: "/zh-CN/muse-video-2/muse-video-2-lite-i2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-i2v", permanent: true },
  { source: "/muse-video-2/muse-video-2-lite-r2v", destination: "/muse-video-2/muse-video-2-saver-r2v", permanent: true },
  { source: "/en/muse-video-2/muse-video-2-lite-r2v", destination: "/muse-video-2/muse-video-2-saver-r2v", permanent: true },
  { source: "/zh/muse-video-2/muse-video-2-lite-r2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-r2v", permanent: true },
  { source: "/zh-CN/muse-video-2/muse-video-2-lite-r2v", destination: "/zh-CN/muse-video-2/muse-video-2-saver-r2v", permanent: true },
  { source: "/muse-image-2", destination: "/muse-image-2/muse-image-2", permanent: true },
  { source: "/en/muse-image-2", destination: "/muse-image-2/muse-image-2", permanent: true },
  { source: "/zh/muse-image-2", destination: "/zh-CN/muse-image-2/muse-image-2", permanent: true },
  { source: "/zh-CN/muse-image-2", destination: "/zh-CN/muse-image-2/muse-image-2", permanent: true },
  { source: "/magi-2-5", destination: "/magi-2-5/magi-2-5-t2v", permanent: true },
  { source: "/magi-2.5", destination: "/magi-2-5/magi-2-5-t2v", permanent: true },
  { source: "/en/magi-2-5", destination: "/magi-2-5/magi-2-5-t2v", permanent: true },
  { source: "/zh/magi-2-5", destination: "/zh-CN/magi-2-5/magi-2-5-t2v", permanent: true },
  { source: "/zh-CN/magi-2-5", destination: "/zh-CN/magi-2-5/magi-2-5-t2v", permanent: true },
  ...manifest.pages
    .filter((page) => Boolean(page.legacy))
    .map((page) => ({ source: page.legacy, destination: `/${page.slug}`, permanent: true }))
    .filter((redirect) => redirect.source !== redirect.destination),
  ...manifest.pages.flatMap((page) => [
    { source: `/en/${page.slug}`, destination: `/${page.slug}`, permanent: true },
    { source: `/zh/${page.slug}`, destination: `/zh-CN/${page.slug}`, permanent: true },
  ]),
  ...extraDirectSlugs.flatMap((slug) => [
    { source: `/en/${slug}`, destination: `/${slug}`, permanent: true },
    { source: `/zh/${slug}`, destination: `/zh-CN/${slug}`, permanent: true },
  ]),
  ...Object.entries(schemaRedirects).map(([source, destination]) => ({ source, destination, permanent: true })),
];
const configuredSchemaPaths = Object.keys(schemaRedirects).sort();
const sourceSchemaPaths = [...(manifest.schemaPaths || [])].sort();
if (JSON.stringify(configuredSchemaPaths) !== JSON.stringify(sourceSchemaPaths)) {
  throw new Error("Schema redirect map does not match the schema-only sitemap paths");
}

const config = {
  $schema: "https://mintlify.com/docs.json",
  theme: "mint",
  name: "APIPod Docs",
  description: "APIPod API documentation for LLM gateways, image, video, and audio generation models.",
  colors: brandColors,
  favicon: "/favicon.ico",
  logo: { light: "/logo.svg", dark: "/logo.svg", href: "https://www.apipod.ai" },
  icons: { library: "lucide" },
  navigation: {
    languages: [
      { language: "en", default: true, tabs: localizedTabs("en") },
      { language: "zh-CN", tabs: localizedTabs("zh") }
    ]
  },
  navbar: {
    links: [
      { label: "Models", href: "https://www.apipod.ai/models" },
      { label: "Pricing", href: "https://www.apipod.ai/pricing" },
      { label: "Support", href: "mailto:api@apipod.ai" }
    ],
    primary: { type: "button", label: "Console", href: "https://www.apipod.ai/console" }
  },
  api: {
    openapi: openApiSources,
    playground: { display: "interactive", proxy: false },
    examples: { languages: ["curl", "python", "go", "rust", "javascript"], defaults: "required" },
    url: "full"
  },
  search: { prompt: "Search APIPod documentation" },
  seo: { indexing: "navigable" },
  contextual: { options: ["copy", "view", "chatgpt", "claude", "cursor"] },
  redirects,
  footer: { socials: { github: "https://github.com/geniuspath" } }
};

await fs.writeFile(path.join(root, "docs.json"), `${JSON.stringify(config, null, 2)}\n`);
const navigationPageCount = new Set(config.navigation.languages.flatMap((language) =>
  language.tabs.flatMap((tab) => collectNavigationPages(tab.groups))
)).size;
console.log(`Generated ${config.navigation.languages.length} languages, ${navigationPageCount} navigation pages, and ${redirects.length} redirects.`);

function collectNavigationPages(nodes, output = []) {
  for (const node of nodes || []) {
    for (const page of node.pages || []) {
      if (typeof page === "string") output.push(page);
      else collectNavigationPages([page], output);
    }
  }
  return output;
}
