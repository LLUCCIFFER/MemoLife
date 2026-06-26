import breakfastSketch from "../assets/breakfast-sketch.svg";
import streetSketch from "../assets/street-sketch.svg";
import noteSketch from "../assets/note-sketch.svg";
import type { DayMemory } from "../types";

export const todayMemory: DayMemory = {
  date: "2026-06-23",
  displayDate: "6 月 23 日",
  dayTitle: "今天有点值得一记",
  dayMood: "轻微忙碌，但有几格很亮",
  topics: ["食物", "风景", "idea", "小确幸"],
  selectedDiaryId: "diary-1",
  fragments: [
    {
      id: "frag-1",
      createdAt: "08:42",
      type: "mixed",
      text: "早饭的贝果意外好吃，奶油奶酪抹得像一朵小云。",
      media: [
        {
          id: "media-breakfast",
          alt: "手绘风早餐贝果",
          url: breakfastSketch,
          palette: "lemon",
        },
      ],
      mood: "好吃",
      scene: "早餐",
      tags: ["食物", "小确幸"],
      aiSummary: "早餐贝果很加分。",
    },
    {
      id: "frag-2",
      createdAt: "13:16",
      type: "image",
      text: "午后路过转角，光落在斑马线旁边，像漫画里的过场。",
      media: [
        {
          id: "media-street",
          alt: "手绘风街角光影",
          url: streetSketch,
          palette: "sky",
        },
      ],
      mood: "路过",
      scene: "通勤",
      tags: ["风景", "路上"],
      aiSummary: "街角光影像一格漫画。",
    },
    {
      id: "frag-3",
      createdAt: "18:28",
      type: "voice",
      text: "突然想到 MemoLife 的 plog 可以像生活分镜，用户不用从空白画布开始。",
      transcript: "生活分镜比普通日记列表更有回看欲。",
      media: [
        {
          id: "media-note",
          alt: "手绘风灵感便签",
          url: noteSketch,
          palette: "lilac",
        },
      ],
      mood: "灵感",
      scene: "下班路上",
      tags: ["idea", "产品"],
      aiSummary: "产品灵感和分镜视觉绑定。",
    },
  ],
  diaryVersions: [
    {
      id: "diary-1",
      title: "贝果、街角和一个新点子",
      tone: "可爱吐槽",
      summary: [
        "早餐先赢一局，贝果负责把早晨哄好。",
        "午后的街角光影很会抢镜。",
        "下班路上冒出一个关于生活分镜的新 idea。",
      ],
      body:
        "今天不是那种轰轰烈烈的大日子，但每一格都挺会自己发光。早饭的贝果先把开场稳住，午后的街角又补了一点像漫画过场的光。到了下班路上，关于 MemoLife 的生活分镜想法突然冒出来，像给这一天加了一个小小彩蛋。",
      quote: "今天不是很宏大，但每一格都挺会发光。",
      emotionTail: "今天的情绪像轻微忙碌里夹着几块亮色。",
    },
  ],
  plogOutputs: [
    {
      id: "plog-1",
      style: "comic",
      aspectRatio: "4:5",
      title: "今日生活分镜",
      caption: "贝果、街角、和一个会发光的小点子",
    },
  ],
};

export const archiveMemories: DayMemory[] = [
  todayMemory,
  {
    date: "2025-06-24",
    displayDate: "2025 年 6 月 24 日",
    dayTitle: "旧本子里的一个小点子",
    dayMood: "很轻，但翻到时会笑一下",
    topics: ["idea", "小确幸"],
    selectedDiaryId: "diary-2025-0624",
    fragments: [
      {
        id: "frag-2025-0624-1",
        createdAt: "21:18",
        type: "mixed",
        text: "在旧本子上写下：以后要做一个能把碎碎念变成生活漫画的 App。",
        media: [
          {
            id: "media-2025-0624-note",
            alt: "手绘风旧本子灵感",
            url: noteSketch,
            palette: "lilac",
          },
        ],
        mood: "灵感",
        scene: "睡前",
        tags: ["idea", "小确幸"],
        aiSummary: "一年前的随手想法，像给今天埋了一个小伏笔。",
      },
    ],
    diaryVersions: [
      {
        id: "diary-2025-0624",
        title: "旧本子里的小伏笔",
        tone: "温柔叙事",
        summary: ["睡前翻到旧本子。", "写下了生活漫画 App 的想法。", "一年后再看，像被过去的自己轻轻拍了一下。"],
        body:
          "睡前在旧本子里写下一个很小的想法：如果有个 App 能把每天的碎碎念、照片和心情变成生活漫画，好像就不会那么容易忘记普通日子。那时它只是几行字，今天再翻到，突然像是过去的自己递来一张便签。",
        quote: "有些灵感当时很小，隔一年看，才发现它一直亮着。",
        emotionTail: "那天的心情很轻，像把一个小种子夹进了本子里。",
      },
    ],
    plogOutputs: [
      {
        id: "plog-2025-0624",
        style: "cutout",
        aspectRatio: "1:1",
        title: "旧本子里的小伏笔",
        caption: "一年前的碎碎念，今天忽然接上了线",
      },
    ],
  },
  {
    date: "2026-06-22",
    displayDate: "6 月 22 日",
    dayTitle: "雨后便利店",
    dayMood: "只有一格，但味道很清楚",
    topics: ["小确幸", "风景"],
    selectedDiaryId: "diary-0622",
    fragments: [
      {
        id: "frag-0622-1",
        createdAt: "20:04",
        type: "mixed",
        text: "雨停后去便利店，门口的灯和湿地面一起亮着。",
        media: [
          {
            id: "media-0622-street",
            alt: "手绘风雨后街角",
            url: streetSketch,
            palette: "sky",
          },
        ],
        mood: "安静",
        scene: "便利店",
        tags: ["小确幸", "风景"],
        aiSummary: "雨后便利店像一格安静分镜。",
      },
    ],
    diaryVersions: [
      {
        id: "diary-0622",
        title: "雨后便利店那一格",
        tone: "温柔叙事",
        summary: ["雨停得刚刚好。", "便利店灯光接住了晚上。", "这一天只有一格也够了。"],
        body:
          "雨停之后去便利店，门口的灯和湿地面一起亮着。记录不多，但这一格很清楚，像晚上被轻轻按下了暂停键。",
        quote: "有些日子不用很多素材，一盏灯就能记住。",
        emotionTail: "今天的情绪很安静，也很容易被记住。",
      },
    ],
    plogOutputs: [
      {
        id: "plog-0622",
        style: "filter",
        aspectRatio: "4:5",
        title: "雨后便利店",
        caption: "湿漉漉的路和亮起来的门口",
      },
    ],
  },
  {
    date: "2026-06-21",
    displayDate: "6 月 21 日",
    dayTitle: "空白也算一种页码",
    dayMood: "今天还没留下片段",
    topics: [],
    selectedDiaryId: "",
    fragments: [],
    diaryVersions: [],
    plogOutputs: [],
  },
  {
    date: "2026-06-18",
    displayDate: "6 月 18 日",
    dayTitle: "一顿值得记住的晚饭",
    dayMood: "食物负责把一天收尾",
    topics: ["食物", "小确幸"],
    selectedDiaryId: "diary-0618",
    fragments: [
      {
        id: "frag-0618-1",
        createdAt: "19:35",
        type: "image",
        text: "晚饭的汤很鲜，喝完觉得整个人终于回到座位上。",
        media: [
          {
            id: "media-0618-food",
            alt: "手绘风晚餐",
            url: breakfastSketch,
            palette: "coral",
          },
        ],
        mood: "好吃",
        scene: "晚饭",
        tags: ["食物", "小确幸"],
        aiSummary: "晚饭把这一天温柔收住。",
      },
    ],
    diaryVersions: [
      {
        id: "diary-0618",
        title: "晚饭负责收尾",
        tone: "简短清爽",
        summary: ["一天很普通。", "汤很鲜。", "晚饭把人拉回来了。"],
        body:
          "这一天没有太多起伏，晚饭的汤却很鲜。喝完之后，整个人像终于回到自己的座位上，连普通也变得顺了一点。",
        quote: "食物有时候比道理管用。",
        emotionTail: "今天的情绪被晚饭稳稳接住了。",
      },
    ],
    plogOutputs: [],
  },
];

export const memoryHighlights = archiveMemories
  .filter((memory) => memory.fragments.length > 0)
  .map((memory) => ({
    date: memory.displayDate,
    title: memory.dayTitle,
    tag: memory.topics[0] ?? "记录",
    color: memory.topics.includes("食物") ? "coral" : memory.topics.includes("idea") ? "lilac" : "sky",
  }));
